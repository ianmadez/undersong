#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]
//! Undersong for Windows: a window, and a small server that holds the whole game.
//! The window only ever talks to 127.0.0.1. Nothing is open to the network until the player presses Host;
//! then the same files and the room are offered on the local network. `--serve` runs without a window.
mod copies;
mod files;
mod frame;
mod gpu;
mod room;
mod update;

use axum::{extract::{ConnectInfo, State}, http::{header, HeaderMap, StatusCode}, response::IntoResponse, routing::{get, post}, Json, Router};
use room::Room;
use tauri::Manager;
use serde_json::{json, Value};
use std::{net::SocketAddr, path::PathBuf, sync::{Arc, Mutex, OnceLock}, time::{Duration, Instant}};
use tokio::{net::TcpListener, task::JoinHandle};

const PORT: u16 = 47800;
const LAN: u16 = 47801;

pub struct App { pub room: Arc<Room>, win: OnceLock<tauri::AppHandle>, dir: PathBuf, lan: Mutex<Option<JoinHandle<()>>>, port: u16, lan_port: u16, seen: Mutex<Instant> }
impl App {
    fn window(&self) -> Option<tauri::WebviewWindow> { self.win.get()?.get_webview_window("main") }
    /// a moment later, so that whoever asked still gets an answer
    fn quit(self: &Arc<Self>) { let a = self.clone(); tokio::spawn(async move { tokio::time::sleep(Duration::from_millis(250)).await; 
        // a window that will not close must not hold the port: whoever comes next is waiting for it
        std::thread::spawn(|| { std::thread::sleep(Duration::from_secs(4)); std::process::exit(0) });
        match a.win.get() { Some(h) => h.exit(0), None => std::process::exit(0) }
    }); }
    fn hosting(&self) -> bool { self.lan.lock().unwrap().is_some() }
    fn shut(&self) { if let Some(t) = self.lan.lock().unwrap().take() { t.abort(); } self.room.close(); }
}

#[derive(Clone)]
struct Ctx { app: Arc<App>, local: bool }

/// Only the game's own window may open the room. The Host check stops a web page from reaching in by DNS tricks.
fn own_window(c: &Ctx, from: &SocketAddr, h: &HeaderMap) -> bool {
    let ok = |v: &str| v == format!("127.0.0.1:{}", c.app.port);
    let get = |k| h.get(k).and_then(|v: &axum::http::HeaderValue| v.to_str().ok());
    c.local && from.ip().is_loopback() && get(header::HOST).is_some_and(ok)
        && get(header::ORIGIN).is_none_or(|o| o.strip_prefix("http://").is_some_and(ok))
}

fn addresses(port: u16) -> Vec<String> {
    let mut v: Vec<String> = local_ip_address::list_afinet_netifas().unwrap_or_default().into_iter()
        .filter_map(|(_, ip)| match ip { std::net::IpAddr::V4(a) if !a.is_loopback() && !a.is_link_local() => Some(a), _ => None })
        .map(|a| format!("{a}:{port}")).collect();
    // the address the router knows comes first
    if let Ok(ip) = local_ip_address::local_ip() { let me = format!("{ip}:{port}"); v.retain(|x| *x != me); v.insert(0, me); }
    v
}

fn status(c: &Ctx, own: bool) -> Value {
    let (v, id) = (env!("CARGO_PKG_VERSION"), files::id());
    let on = c.app.lan.lock().unwrap().is_some();
    if own { json!({"app": true, "own": true, "version": v, "built": files::PACKED, "game": id, "ready": !on && files::ready(), "last": c.app.room.old_code(), "rooms": c.app.room.rooms(), "program": update::NEW_EXE.load(std::sync::atomic::Ordering::SeqCst), "waiting": files::ready(), "say": update::said(), "looking": update::looking(), "getting": update::getting().map(|(g, of)| json!([g, of])), "window": c.app.window().map(|_| frame::picked(&c.app.dir)), "hosting": on, "code": if on { c.app.room.code() } else { String::new() }, "at": if on { addresses(c.app.lan_port) } else { vec![] }}) }
    else { json!({"app": true, "own": false, "version": v, "built": files::PACKED, "game": id, "hosting": on}) }
}

async fn info(State(c): State<Ctx>, ConnectInfo(from): ConnectInfo<SocketAddr>, h: HeaderMap) -> Json<Value> {
    let own = own_window(&c, &from, &h);
    if own { *c.app.seen.lock().unwrap() = Instant::now(); }
    Json(status(&c, own))
}

async fn host(State(c): State<Ctx>, ConnectInfo(from): ConnectInfo<SocketAddr>, h: HeaderMap, Json(q): Json<Value>) -> impl IntoResponse {
    if !own_window(&c, &from, &h) { return (StatusCode::FORBIDDEN, Json(json!({"error": "Only the game window can do that."}))); }
    let on = q["on"].as_bool().unwrap_or(false);
    // {"on":true} alone means the room of a moment ago, {"code":"..."} one of the old ones, {"new":true} a new one
    let (want, fresh) = (q["code"].as_str(), q["new"].as_bool().unwrap_or(false));
    if on && c.app.hosting() && (fresh || want.is_some_and(|w| !w.eq_ignore_ascii_case(&c.app.room.code()))) { c.app.shut(); tokio::time::sleep(Duration::from_millis(400)).await; }
    let running = c.app.lan.lock().unwrap().is_some();
    if on && !running {
        match TcpListener::bind(("0.0.0.0", c.app.lan_port)).await {
            Ok(l) => {
                c.app.room.open(want, fresh);
                let r = router(Ctx { app: c.app.clone(), local: false });
                let t = tokio::spawn(async move { let _ = axum::serve(l, r.into_make_service_with_connect_info::<SocketAddr>()).await; });
                *c.app.lan.lock().unwrap() = Some(t);
                // the room waits for whoever opened it, but not for ever
                let app = c.app.clone();
                tokio::spawn(async move { loop { tokio::time::sleep(Duration::from_secs(1)).await; if !app.hosting() { break } if app.room.alone() > room::hold() { app.shut(); break } } });
            }
            Err(e) => return (StatusCode::CONFLICT, Json(json!({"error": format!("Could not open port {}: {e}", c.app.lan_port)}))),
        }
    } else if !on {
        c.app.shut();
    }
    (StatusCode::OK, Json(status(&c, true)))
}

/// The cards to choose from, and which is picked. A post picks one: {"use":"auto"}, {"use":"fast"} or {"use":"saver"}
fn cards(c: &Ctx) -> Value { let n = gpu::names().filter(|(a, b)| a != b); json!({"auto": true, "fast": n.as_ref().map(|x| &x.0), "saver": n.as_ref().map(|x| &x.1), "use": gpu::picked(&c.app.dir)}) }
async fn card(State(c): State<Ctx>, ConnectInfo(from): ConnectInfo<SocketAddr>, h: HeaderMap) -> impl IntoResponse {
    if own_window(&c, &from, &h) { (StatusCode::OK, Json(cards(&c))) } else { (StatusCode::FORBIDDEN, Json(json!({}))) }
}
async fn choose(State(c): State<Ctx>, ConnectInfo(from): ConnectInfo<SocketAddr>, h: HeaderMap, Json(q): Json<Value>) -> impl IntoResponse {
    if !own_window(&c, &from, &h) { return (StatusCode::FORBIDDEN, Json(json!({}))); }
    let ok = gpu::pick(&c.app.dir, q["use"].as_str().unwrap_or(""));
    (if ok { StatusCode::OK } else { StatusCode::BAD_REQUEST }, Json(cards(&c)))
}

type No = (StatusCode, Json<Value>);
fn only_own(c: &Ctx, from: &SocketAddr, h: &HeaderMap) -> Result<(), No> { if own_window(c, from, h) { Ok(()) } else { Err((StatusCode::FORBIDDEN, Json(json!({})))) } }

/// {"mode":"window"}, {"mode":"full"} or {"mode":"borderless"}
async fn window(State(c): State<Ctx>, ConnectInfo(from): ConnectInfo<SocketAddr>, h: HeaderMap, Json(q): Json<Value>) -> Result<Json<Value>, No> {
    only_own(&c, &from, &h)?;
    let ok = c.app.window().is_some_and(|w| frame::pick(&c.app.dir, &w, q["mode"].as_str().unwrap_or("")));
    if ok { Ok(Json(status(&c, true))) } else { Err((StatusCode::BAD_REQUEST, Json(json!({})))) }
}
/// Looks for an update now instead of in a few minutes. It answers at once: `looking` and `getting` in /api/info say how it goes
async fn look(State(c): State<Ctx>, ConnectInfo(from): ConnectInfo<SocketAddr>, h: HeaderMap) -> Result<Json<Value>, No> {
    only_own(&c, &from, &h)?;
    update::look();
    Ok(Json(status(&c, true)))
}
/// Closes the game and opens it again, as whatever program is in its place by now
async fn restart(State(c): State<Ctx>, ConnectInfo(from): ConnectInfo<SocketAddr>, h: HeaderMap) -> Result<Json<Value>, No> {
    only_own(&c, &from, &h)?;
    let child = if c.app.win.get().is_some() { std::env::current_exe().and_then(|me| std::process::Command::new(me).arg(copies::AFTER).spawn()).ok() } else { None };
    // only leave once the new one is really up: something may have stopped it at the door
    let started = match child { Some(mut p) => { tokio::time::sleep(Duration::from_millis(400)).await; matches!(p.try_wait(), Ok(None)) } None => false };
    if !started { return Err((StatusCode::CONFLICT, Json(json!({})))) }
    c.app.quit();
    Ok(Json(json!({"ok": true})))
}
/// A newer copy wants this one's place. Not while friends are in the room
async fn leave(State(c): State<Ctx>, ConnectInfo(from): ConnectInfo<SocketAddr>, h: HeaderMap) -> Result<Json<Value>, No> {
    only_own(&c, &from, &h)?;
    if c.app.hosting() && c.app.room.anyone() { return Err((StatusCode::CONFLICT, Json(json!({})))) }
    c.app.quit();
    Ok(Json(json!({"ok": true})))
}

async fn page(State(c): State<Ctx>, uri: axum::http::Uri) -> impl IntoResponse {
    if c.local && c.app.lan.lock().unwrap().is_none() { files::turn_over(); }
    files::serve(uri).await
}

fn router(c: Ctx) -> Router {
    Router::new().route("/api/info", get(info)).route("/api/host", post(host)).route("/api/gpu", get(card).post(choose)).route("/api/window", post(window)).route("/api/update", post(look)).route("/api/restart", post(restart)).route("/api/leave", post(leave)).route("/ws", get(room::ws)).route("/", get(page)).fallback(files::serve).with_state(c)
}
impl axum::extract::FromRef<Ctx> for Arc<Room> { fn from_ref(c: &Ctx) -> Self { c.app.room.clone() } }

fn data_dir() -> PathBuf {
    std::env::var_os("UNDERSONG_DATA").map(PathBuf::from)
        .unwrap_or_else(|| std::env::var_os("LOCALAPPDATA").map(PathBuf::from).unwrap_or_else(std::env::temp_dir).join("Undersong"))
}

fn main() {
    let serve_only = std::env::args().any(|a| a == "--serve");
    let base: u16 = std::env::var("UNDERSONG_PORT").ok().and_then(|p| p.parse().ok()).unwrap_or(PORT);
    let rt = tokio::runtime::Builder::new_multi_thread().worker_threads(2).enable_all().build().expect("runtime");
    let dir = data_dir();
    let _ = std::fs::create_dir_all(&dir);
    let after = std::env::args().any(|a| a == copies::AFTER);
    copies::make_way(base, after, serve_only);
    // The port stays the same between runs because the browser keeps saves by address. A second copy of the
    // game finds it taken and simply opens another window on the first one's server.
    let (port, app) = rt.block_on(async {
        match TcpListener::bind(("127.0.0.1", base)).await {
            Ok(l) => {
                let app = Arc::new(App { room: Room::new(dir.clone()), win: OnceLock::new(), dir: dir.clone(), lan: Mutex::new(None), port: base, lan_port: if base == PORT { LAN } else { base + 1 }, seen: Mutex::new(Instant::now()) });
                let r = router(Ctx { app: app.clone(), local: true });
                tokio::spawn(async move { let _ = axum::serve(l, r.into_make_service_with_connect_info::<SocketAddr>()).await; });
                (base, Some(app))
            }
            Err(_) => (base, None),
        }
    });
    if app.is_some() { update::start(&dir, std::time::Duration::from_secs(if after { 0 } else { 6 })); }
    if serve_only { println!("http://127.0.0.1:{port}"); rt.block_on(std::future::pending::<()>()); return; }
    let args = format!("--disable-features=msWebOOUI,msPdfOOUI,msSmartScreenProtection --autoplay-policy=no-user-gesture-required{}", gpu::switch(&dir, app.is_some()));
    if app.is_some() { copies::browser_gone(&dir); }
    let mine = app.clone();
    let home: tauri::Url = format!("http://127.0.0.1:{port}/").parse().unwrap();
    let inside = home.clone();
    tauri::Builder::default()
        .setup(move |a| {
            let shape = frame::picked(&dir);
            let w = tauri::WebviewWindowBuilder::new(a, "main", tauri::WebviewUrl::External(home))
                .title("Undersong").inner_size(1440.0, 860.0).min_inner_size(900.0, 560.0).maximized(shape == "window")
                .background_color(tauri::window::Color(0, 0, 0, 255))
                // sound may start from a controller press, which browsers do not count as a click
                .additional_browser_args(&args)
                .data_directory(dir.join("web"))
                .on_navigation(move |u| u.origin() == inside.origin())
                .build()?;
            if shape != "window" { let _ = frame::put(&w, shape); }
            if let Some(x) = &mine { let _ = x.win.set(a.handle().clone()); }
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("window")
        .run(move |a, e| {
            // Closing the window with friends in the room keeps the room going for a while, out of sight, so they are
            // not thrown out and the host can open the game again and walk back in.
            let tauri::RunEvent::ExitRequested { api, code: None, .. } = e else { return };
            let Some(app) = app.clone().filter(|x| x.hosting() && x.room.anyone()) else { return };
            api.prevent_exit();
            let a = a.clone();
            std::thread::spawn(move || loop {
                std::thread::sleep(Duration::from_secs(2));
                // a second window may be playing from this one's server: it asks for /api/info twice a minute
                if !(app.hosting() && app.room.anyone()) && app.seen.lock().unwrap().elapsed() > Duration::from_secs(150) { a.exit(0); break }
            });
        });
    rt.shutdown_background();
}
