//! One private room, up to eight people. The server is a post office: it hands out seat numbers, passes messages
//! on, and keeps the few facts that must outlive a session (which crystals are gone, what time it is). Every room
//! is kept for good as `rooms/<code>.json`, so its host can open the same one again with the same code. The game
//! itself runs in the players' browsers.
//!
//! Every frame from a player is `[to][payload]`, to = seat 0..7 or 255 for everyone else.
//! Every frame to a player is `[from][payload]`, from = seat, or 255 when the server itself is speaking (JSON).
//! A payload that starts with byte 9 is a fact: JSON `{"k":"...","v":...}`, kept, and passed on.
use axum::{extract::{ws::{Message, WebSocket}, ConnectInfo, Query, State, WebSocketUpgrade}, http::StatusCode, response::{IntoResponse, Response}};
use futures_util::{SinkExt, StreamExt};
use serde_json::{json, Map, Value};
use std::{collections::HashMap, net::SocketAddr, path::PathBuf, sync::{atomic::{AtomicBool, Ordering}, Arc, Mutex}, time::{Duration, Instant}};
use tokio::sync::{mpsc, Notify};

const SEATS: usize = 8;
const BIGGEST: usize = 32 * 1024;
const PER_SECOND: u32 = 240;
const FACTS: usize = 20_000;
/// how long a room waits for the person who opened it, and how long its code survives the program being closed
pub const HOLD: Duration = Duration::from_secs(300);
pub fn hold() -> Duration { std::env::var("UNDERSONG_HOLD").ok().and_then(|s| s.parse().ok()).map_or(HOLD, Duration::from_secs) }
fn unix() -> u64 { std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).map_or(0, |d| d.as_secs()) }

struct Seat { tx: mpsc::Sender<Message>, name: String, order: u64, kick: Arc<Notify>, here: bool }
#[derive(Default)]
struct Inner { seats: [Option<Seat>; SEATS], code: String, open: bool, next: u64, facts: Map<String, Value>, who: Vec<String>, wrong: Vec<Instant>, left: Option<Instant> }
/// `dir` holds everything: `room.json` (the room open now, or a moment ago) and `rooms/`
pub struct Room { inner: Mutex<Inner>, dir: PathBuf, dirty: AtomicBool }

fn new_code() -> String {
    const A: &[u8] = b"ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // nothing that looks like something else
    let mut b = [0u8; 5];
    getrandom::fill(&mut b).expect("random");
    b.iter().map(|x| A[*x as usize % A.len()] as char).collect()
}
fn clean(s: &str) -> String { s.chars().filter(|c| c.is_alphanumeric() || " '-_.".contains(*c)).take(16).collect::<String>().trim().to_string() }
fn say(v: Value) -> Message { let mut b = vec![255u8]; b.extend(v.to_string().into_bytes()); Message::Binary(b.into()) }

fn good(c: &str) -> bool { c.len() == 5 && c.bytes().all(|b| b.is_ascii_alphanumeric()) }

impl Inner {
    fn host(&self) -> i32 { self.seats.iter().enumerate().filter_map(|(i, s)| s.as_ref().map(|s| (s.order, i as i32))).min().map_or(-1, |x| x.1) }
    /// a player who cannot keep up loses messages, never slows the others down
    fn send(&self, to: usize, from: usize, m: &Message) { for (i, s) in self.seats.iter().enumerate() { if i != from && (to == 255 || to == i) { if let Some(s) = s { let _ = s.tx.try_send(m.clone()); } } } }
}

impl Room {
    pub fn new(dir: PathBuf) -> Arc<Self> {
        let _ = std::fs::create_dir_all(dir.join("rooms"));
        let r = Arc::new(Room { inner: Mutex::new(Inner::default()), dir, dirty: AtomicBool::new(false) });
        let w = Arc::downgrade(&r);
        if tokio::runtime::Handle::try_current().is_ok() {
            tokio::spawn(async move { loop { tokio::time::sleep(Duration::from_secs(2)).await; match w.upgrade() { Some(r) => { r.save(); r.keep_code() } None => break } } });
        }
        r
    }
    fn page(&self, code: &str) -> PathBuf { self.dir.join("rooms").join(format!("{code}.json")) }
    fn read(&self, code: &str) -> Option<Value> { serde_json::from_slice(&std::fs::read(self.page(code)).ok()?).ok() }
    /// written beside the old file and then swapped in, so a crash can never leave half a world
    fn save(&self) {
        if !self.dirty.swap(false, Ordering::SeqCst) { return; }
        let (code, b) = { let i = self.inner.lock().unwrap(); (i.code.clone(), json!({"t": unix(), "who": i.who, "facts": i.facts}).to_string()) };
        if !good(&code) { return; }
        let f = self.page(&code);
        let t = f.with_extension("tmp");
        if std::fs::write(&t, b).and_then(|_| std::fs::rename(&t, &f)).is_err() { self.dirty.store(true, Ordering::SeqCst); }
    }
    pub fn code(&self) -> String { self.inner.lock().unwrap().code.clone() }
    /// every room ever opened here, the latest first
    pub fn rooms(&self) -> Vec<Value> {
        let mut v: Vec<Value> = std::fs::read_dir(self.dir.join("rooms")).into_iter().flatten().flatten().filter_map(|e| {
            let p = e.path();
            if p.extension()? != "json" { return None; }
            let c = p.file_stem()?.to_str().filter(|c| good(c))?.to_string();
            let r = self.read(&c)?;
            Some(json!({"code": c, "t": r["t"].as_u64().unwrap_or(0), "who": r["who"]}))
        }).collect();
        v.sort_by_key(|r| std::cmp::Reverse(r["t"].as_u64()));
        v.truncate(12);
        v
    }
    /// `want` opens a room that was open before. Without it, the one that was open a moment ago, or a new one
    pub fn open(&self, want: Option<&str>, fresh: bool) {
        self.save();
        let want = want.map(str::to_ascii_uppercase).filter(|c| good(c) && self.page(c).is_file());
        let code = want.or_else(|| if fresh { None } else { self.old_code() }).unwrap_or_else(new_code);
        let old = self.read(&code);
        let mut i = self.inner.lock().unwrap();
        // before rooms were kept apart there was one world.json for all of them: the first room opened inherits it
        let before = self.dir.join("world.json");
        i.facts = match &old {
            Some(r) => r["facts"].as_object().cloned().unwrap_or_default(),
            None => { let f = std::fs::read(&before).ok().and_then(|b| serde_json::from_slice(&b).ok()).unwrap_or_default(); let _ = std::fs::rename(&before, before.with_extension("old")); f }
        };
        i.who = old.and_then(|r| serde_json::from_value(r["who"].clone()).ok()).unwrap_or_default();
        i.code = code; i.open = true; i.wrong.clear(); i.left = Some(Instant::now());
        drop(i);
        self.dirty.store(true, Ordering::SeqCst);
        self.save();
        self.keep_code();
    }
    /// The code is noted while the room is open. If the program is closed or dies, opening a room again soon
    /// brings the same one back, and everyone who is still trying the door gets in.
    fn note(&self) -> PathBuf { self.dir.join("room.json") }
    fn keep_code(&self) { let i = self.inner.lock().unwrap(); if i.open { let _ = std::fs::write(self.note(), json!({"code": i.code, "t": unix()}).to_string()); } }
    pub fn old_code(&self) -> Option<String> {
        let v: Value = serde_json::from_slice(&std::fs::read(self.note()).ok()?).ok()?;
        (unix().saturating_sub(v["t"].as_u64()?) < hold().as_secs()).then_some(())?;
        v["code"].as_str().filter(|c| good(c)).map(str::to_string)
    }
    /// how long the person at this computer has been out of their own room
    pub fn alone(&self) -> Duration { self.inner.lock().unwrap().left.map_or(Duration::ZERO, |t| t.elapsed()) }
    pub fn anyone(&self) -> bool { self.inner.lock().unwrap().seats.iter().any(Option::is_some) }
    pub fn close(&self) { { let mut i = self.inner.lock().unwrap(); if i.open { self.dirty.store(true, Ordering::SeqCst); } i.open = false; for s in i.seats.iter().flatten() { s.kick.notify_one(); } } let _ = std::fs::remove_file(self.note()); self.save(); }

    fn admit(&self, code: &str) -> Result<(), (StatusCode, &'static str)> {
        let mut i = self.inner.lock().unwrap();
        i.wrong.retain(|t| t.elapsed() < Duration::from_secs(60));
        if !i.open { return Err((StatusCode::NOT_FOUND, "closed")); }
        if i.wrong.len() >= 30 { return Err((StatusCode::TOO_MANY_REQUESTS, "wait")); }
        if !code.eq_ignore_ascii_case(&i.code) { i.wrong.push(Instant::now()); return Err((StatusCode::FORBIDDEN, "code")); }
        if i.seats.iter().all(Option::is_some) { return Err((StatusCode::CONFLICT, "full")); }
        Ok(())
    }
    fn sit(&self, name: &str, here: bool) -> Option<(usize, mpsc::Receiver<Message>, Arc<Notify>)> {
        let mut i = self.inner.lock().unwrap();
        let id = i.seats.iter().position(Option::is_none)?;
        let (tx, rx) = mpsc::channel(256);
        let kick = Arc::new(Notify::new());
        i.next += 1;
        let order = i.next;
        i.seats[id] = Some(Seat { tx: tx.clone(), name: clean(name), order, kick: kick.clone(), here });
        if here { i.left = None; }
        // who has been in here, so the host can tell their rooms apart
        let n = clean(name);
        if !here && !n.is_empty() && !i.who.contains(&n) { i.who.push(n); if i.who.len() > 7 { i.who.remove(0); } self.dirty.store(true, Ordering::SeqCst); }
        let peers: Vec<Value> = i.seats.iter().enumerate().filter(|(k, _)| *k != id).filter_map(|(k, s)| s.as_ref().map(|s| json!({"id": k, "name": s.name}))).collect();
        let host = i.host();
        let _ = tx.try_send(say(json!({"t": "hi", "id": id, "host": host, "peers": peers, "facts": i.facts})));
        i.send(255, id, &say(json!({"t": "in", "id": id, "name": i.seats[id].as_ref().unwrap().name, "host": host})));
        Some((id, rx, kick))
    }
    fn leave(&self, id: usize) { let mut i = self.inner.lock().unwrap(); i.seats[id] = None; if i.left.is_none() && !i.seats.iter().flatten().any(|s| s.here) { i.left = Some(Instant::now()); } let h = i.host(); i.send(255, id, &say(json!({"t": "out", "id": id, "host": h}))); }
    fn frame(&self, id: usize, b: &[u8]) {
        if b.len() < 2 || b.len() > BIGGEST { return; }
        let to = b[0] as usize;
        let mut i = self.inner.lock().unwrap();
        if b[1] == 9 {
            let Ok(v) = serde_json::from_slice::<Value>(&b[2..]) else { return };
            let Some(k) = v["k"].as_str().filter(|k| k.len() <= 64) else { return };
            if !i.facts.contains_key(k) && i.facts.len() >= FACTS { return; }
            i.facts.insert(k.to_string(), v["v"].clone());
            self.dirty.store(true, Ordering::SeqCst);
        }
        let mut out = b.to_vec();
        out[0] = id as u8;
        i.send(to, id, &Message::Binary(out.into()));
    }
}

pub async fn ws(State(room): State<Arc<Room>>, ConnectInfo(from): ConnectInfo<SocketAddr>, Query(q): Query<HashMap<String, String>>, up: WebSocketUpgrade) -> Response {
    let get = |k: &str| q.get(k).cloned().unwrap_or_default();
    if let Err((_, why)) = room.admit(&get("code")) {
        // say why over the socket: a page cannot read the reason for a refused one
        return up.on_upgrade(move |mut s| async move { let _ = s.send(say(json!({"t": "no", "why": why}))).await; let _ = s.send(Message::Close(None)).await; goodbye(&mut s).await; });
    }
    let name = get("name");
    up.max_message_size(BIGGEST).on_upgrade(move |s| play(room, s, name, from.ip().is_loopback())).into_response()
}

/// Hanging up while the other side is still sending makes Windows throw away what it has not read yet, the reason included.
async fn goodbye<S: futures_util::Stream<Item = Result<Message, axum::Error>> + Unpin>(s: &mut S) {
    let _ = tokio::time::timeout(Duration::from_secs(2), async { while let Some(Ok(_)) = s.next().await {} }).await;
}

async fn play(room: Arc<Room>, socket: WebSocket, name: String, here: bool) {
    let (mut out, mut inp) = socket.split();
    let Some((id, mut rx, kick)) = room.sit(&name, here) else { let _ = out.send(say(json!({"t": "no", "why": "full"}))).await; let _ = out.send(Message::Close(None)).await; goodbye(&mut inp).await; return };
    let mut beat = tokio::time::interval(Duration::from_secs(4));
    let (mut heard, mut count, mut second) = (Instant::now(), 0u32, Instant::now());
    loop {
        tokio::select! {
            m = rx.recv() => match m { Some(m) => { if !matches!(tokio::time::timeout(Duration::from_secs(5), out.send(m)).await, Ok(Ok(()))) { break } } None => break },
            m = inp.next() => { heard = Instant::now(); match m {
                Some(Ok(Message::Binary(b))) => { if second.elapsed() > Duration::from_secs(1) { second = Instant::now(); count = 0; } count += 1; if count <= PER_SECOND { room.frame(id, &b); } }
                Some(Ok(Message::Close(_))) | None | Some(Err(_)) => break,
                _ => {} } },
            _ = beat.tick() => { if heard.elapsed() > Duration::from_secs(14) || out.send(Message::Ping(Default::default())).await.is_err() { break } },
            _ = kick.notified() => { let _ = out.send(say(json!({"t": "no", "why": "closed"}))).await; let _ = out.send(Message::Close(None)).await; goodbye(&mut inp).await; break }
        }
    }
    room.leave(id);
}
