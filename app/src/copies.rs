//! One copy of the game runs at a time, or several of the same version sharing the first one's server. A newer copy
//! must not end up showing an older one's game, so it asks that one to leave first.
use crate::update::{mine, version};
use std::{net::TcpListener, os::windows::process::CommandExt, path::Path, process::Command, time::{Duration, Instant}};
use windows::{core::w, Win32::UI::WindowsAndMessaging::{MessageBoxW, IDYES, MB_ICONQUESTION, MB_SETFOREGROUND, MB_YESNO}};

pub const AFTER: &str = "--after-restart";

fn free(port: u16) -> bool { TcpListener::bind(("127.0.0.1", port)).is_ok() }
fn wait_free(port: u16, secs: u64) -> bool {
    let t = Instant::now();
    while !free(port) { if t.elapsed() > Duration::from_secs(secs) { return false } std::thread::sleep(Duration::from_millis(100)); }
    true
}
fn agent() -> ureq::Agent { ureq::Agent::config_builder().timeout_global(Some(Duration::from_secs(3))).build().into() }

/// is the copy holding the port older than this one? The same version can be built twice, so then the time decides
fn older(port: u16) -> bool {
    let Ok(mut r) = agent().get(format!("http://127.0.0.1:{port}/api/info")).call() else { return false };
    let Ok(b) = r.body_mut().read_to_vec() else { return false };
    let j: serde_json::Value = serde_json::from_slice(&b).unwrap_or_default();
    j["app"] == true && j["version"].as_str().and_then(version).is_some_and(|v| v < mine() || v == mine() && j["built"].as_i64().unwrap_or(0) < crate::files::PACKED)
}

/// Called before anything else. Leaves the port free, or held by a copy that is fine to share.
pub fn make_way(port: u16, after: bool, quiet: bool) {
    if after { wait_free(port, 20); return }
    if free(port) || !older(port) { return }
    // it goes by itself when nobody else is in its room. Copies from before 0.8.3 cannot be asked
    if agent().post(format!("http://127.0.0.1:{port}/api/leave")).send_empty().is_ok() && wait_free(port, 8) { return }
    if quiet { return }
    let yes = unsafe { MessageBoxW(None, w!("An older copy of Undersong is still running, perhaps out of sight, holding a room open.\n\nClose it and start the new one? Anyone in its room will be sent out. The room is kept."), w!("Undersong"), MB_YESNO | MB_ICONQUESTION | MB_SETFOREGROUND) };
    if yes != IDYES { return }
    let me = format!("PID ne {}", std::process::id());
    let _ = Command::new("taskkill").args(["/F", "/FI", "IMAGENAME eq Undersong.exe", "/FI", &me]).creation_flags(0x0800_0000).output();
    wait_free(port, 8);
}

/// The browser inside the last window takes a moment to let go of its folder, and a new one will not open until it has.
pub fn browser_gone(dir: &Path) {
    let lock = dir.join("web").join("EBWebView").join("lockfile");
    let t = Instant::now();
    while lock.exists() && std::fs::remove_file(&lock).is_err() && t.elapsed() < Duration::from_secs(8) { std::thread::sleep(Duration::from_millis(100)); }
}
