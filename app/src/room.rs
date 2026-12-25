//! One private room, up to eight people. The server is a post office: it hands out seat numbers, passes messages
//! on, and keeps the few facts that must outlive a session (which crystals are gone). The game itself runs in the
//! players' browsers.
//!
//! Every frame from a player is `[to][payload]`, to = seat 0..7 or 255 for everyone else.
//! Every frame to a player is `[from][payload]`, from = seat, or 255 when the server itself is speaking (JSON).
//! A payload that starts with byte 9 is a fact: JSON `{"k":"...","v":...}`, kept, and passed on.
use axum::{extract::{ws::{Message, WebSocket}, Query, State, WebSocketUpgrade}, http::StatusCode, response::{IntoResponse, Response}};
use futures_util::{SinkExt, StreamExt};
use serde_json::{json, Map, Value};
use std::{collections::HashMap, path::PathBuf, sync::{atomic::{AtomicBool, Ordering}, Arc, Mutex}, time::{Duration, Instant}};
use tokio::sync::{mpsc, Notify};

const SEATS: usize = 8;
const BIGGEST: usize = 32 * 1024;
const PER_SECOND: u32 = 240;
const FACTS: usize = 20_000;

struct Seat { tx: mpsc::Sender<Message>, name: String, order: u64, kick: Arc<Notify> }
#[derive(Default)]
struct Inner { seats: [Option<Seat>; SEATS], code: String, open: bool, next: u64, facts: Map<String, Value>, wrong: Vec<Instant> }
pub struct Room { inner: Mutex<Inner>, file: PathBuf, dirty: AtomicBool }

fn new_code() -> String {
    const A: &[u8] = b"ABCDEFGHJKMNPQRSTUVWXYZ23456789"; // nothing that looks like something else
    let mut b = [0u8; 5];
    getrandom::fill(&mut b).expect("random");
    b.iter().map(|x| A[*x as usize % A.len()] as char).collect()
}
fn clean(s: &str) -> String { s.chars().filter(|c| c.is_alphanumeric() || " '-_.".contains(*c)).take(16).collect::<String>().trim().to_string() }
fn say(v: Value) -> Message { let mut b = vec![255u8]; b.extend(v.to_string().into_bytes()); Message::Binary(b.into()) }

impl Inner {
    fn host(&self) -> i32 { self.seats.iter().enumerate().filter_map(|(i, s)| s.as_ref().map(|s| (s.order, i as i32))).min().map_or(-1, |x| x.1) }
    /// a player who cannot keep up loses messages, never slows the others down
    fn send(&self, to: usize, from: usize, m: &Message) { for (i, s) in self.seats.iter().enumerate() { if i != from && (to == 255 || to == i) { if let Some(s) = s { let _ = s.tx.try_send(m.clone()); } } } }
}

impl Room {
    pub fn new(file: PathBuf) -> Arc<Self> {
        let facts = std::fs::read(&file).ok().and_then(|b| serde_json::from_slice::<Map<String, Value>>(&b).ok()).unwrap_or_default();
        let r = Arc::new(Room { inner: Mutex::new(Inner { facts, ..Default::default() }), file, dirty: AtomicBool::new(false) });
        let w = Arc::downgrade(&r);
        if tokio::runtime::Handle::try_current().is_ok() {
            tokio::spawn(async move { loop { tokio::time::sleep(Duration::from_secs(2)).await; match w.upgrade() { Some(r) => r.save(), None => break } } });
        }
        r
    }
    /// written beside the old file and then swapped in, so a crash can never leave half a world
    fn save(&self) {
        if !self.dirty.swap(false, Ordering::SeqCst) { return; }
        let b = serde_json::to_vec(&self.inner.lock().unwrap().facts).unwrap_or_default();
        let t = self.file.with_extension("tmp");
        if std::fs::write(&t, b).and_then(|_| std::fs::rename(&t, &self.file)).is_err() { self.dirty.store(true, Ordering::SeqCst); }
    }
    pub fn code(&self) -> String { self.inner.lock().unwrap().code.clone() }
    pub fn open(&self) { let mut i = self.inner.lock().unwrap(); i.code = new_code(); i.open = true; i.wrong.clear(); }
    pub fn close(&self) { { let mut i = self.inner.lock().unwrap(); i.open = false; for s in i.seats.iter().flatten() { s.kick.notify_one(); } } self.save(); }

    fn admit(&self, code: &str) -> Result<(), (StatusCode, &'static str)> {
        let mut i = self.inner.lock().unwrap();
        i.wrong.retain(|t| t.elapsed() < Duration::from_secs(60));
        if !i.open { return Err((StatusCode::NOT_FOUND, "closed")); }
        if i.wrong.len() >= 30 { return Err((StatusCode::TOO_MANY_REQUESTS, "wait")); }
        if !code.eq_ignore_ascii_case(&i.code) { i.wrong.push(Instant::now()); return Err((StatusCode::FORBIDDEN, "code")); }
        if i.seats.iter().all(Option::is_some) { return Err((StatusCode::CONFLICT, "full")); }
        Ok(())
    }
    fn sit(&self, name: &str) -> Option<(usize, mpsc::Receiver<Message>, Arc<Notify>)> {
        let mut i = self.inner.lock().unwrap();
        let id = i.seats.iter().position(Option::is_none)?;
        let (tx, rx) = mpsc::channel(256);
        let kick = Arc::new(Notify::new());
        i.next += 1;
        let order = i.next;
        i.seats[id] = Some(Seat { tx: tx.clone(), name: clean(name), order, kick: kick.clone() });
        let peers: Vec<Value> = i.seats.iter().enumerate().filter(|(k, _)| *k != id).filter_map(|(k, s)| s.as_ref().map(|s| json!({"id": k, "name": s.name}))).collect();
        let host = i.host();
        let _ = tx.try_send(say(json!({"t": "hi", "id": id, "host": host, "peers": peers, "facts": i.facts})));
        i.send(255, id, &say(json!({"t": "in", "id": id, "name": i.seats[id].as_ref().unwrap().name, "host": host})));
        Some((id, rx, kick))
    }
    fn leave(&self, id: usize) { let mut i = self.inner.lock().unwrap(); i.seats[id] = None; let h = i.host(); i.send(255, id, &say(json!({"t": "out", "id": id, "host": h}))); }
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

pub async fn ws(State(room): State<Arc<Room>>, Query(q): Query<HashMap<String, String>>, up: WebSocketUpgrade) -> Response {
    let get = |k: &str| q.get(k).cloned().unwrap_or_default();
    if let Err((_, why)) = room.admit(&get("code")) {
        // say why over the socket: a page cannot read the reason for a refused one
        return up.on_upgrade(move |mut s| async move { let _ = s.send(say(json!({"t": "no", "why": why}))).await; let _ = s.send(Message::Close(None)).await; goodbye(&mut s).await; });
    }
    let name = get("name");
    up.max_message_size(BIGGEST).on_upgrade(move |s| play(room, s, name)).into_response()
}

/// Hanging up while the other side is still sending makes Windows throw away what it has not read yet, the reason included.
async fn goodbye<S: futures_util::Stream<Item = Result<Message, axum::Error>> + Unpin>(s: &mut S) {
    let _ = tokio::time::timeout(Duration::from_secs(2), async { while let Some(Ok(_)) = s.next().await {} }).await;
}

async fn play(room: Arc<Room>, socket: WebSocket, name: String) {
    let (mut out, mut inp) = socket.split();
    let Some((id, mut rx, kick)) = room.sit(&name) else { let _ = out.send(say(json!({"t": "no", "why": "full"}))).await; let _ = out.send(Message::Close(None)).await; goodbye(&mut inp).await; return };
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
