//! Updates, straight from the game's public GitHub repository.
//!
//! The game itself (page, scripts, sounds) is whatever the newest commit on `main` holds: it is fetched as one
//! archive of that exact commit, checked, kept in the data folder and used from the next time the page loads.
//! The program is newer only when a release says so; it is checked against the digest GitHub publishes, put in
//! this one's place, and starts the next time the game is opened. Whatever goes wrong, the game that is here plays on.
use crate::files::{self, Pack};
use serde_json::{json, Value};
use sha2::{Digest, Sha256};
use std::{fs, io::Read, path::{Path, PathBuf}, sync::{atomic::{AtomicBool, AtomicU64, Ordering}, mpsc, Mutex, OnceLock}, time::Duration};

pub const REPO: &str = "ianmadez/undersong";
const EVERY: Duration = Duration::from_secs(300);
pub static NEW_EXE: AtomicBool = AtomicBool::new(false);
static DIR: OnceLock<PathBuf> = OnceLock::new();

type Res<T> = Result<T, Box<dyn std::error::Error + Send + Sync>>;

fn get(url: &str, limit: u64, secs: u64) -> Res<Vec<u8>> {
    let a: ureq::Agent = ureq::Agent::config_builder().timeout_connect(Some(Duration::from_secs(5))).timeout_global(Some(Duration::from_secs(secs))).https_only(true).user_agent("undersong-updater").build().into();
    Ok(a.get(url).call()?.body_mut().with_config().limit(limit).read_to_vec()?)
}

/// How far the download has got, for the title screen: bytes here, and bytes in all (0 when GitHub does not say)
static GOT: AtomicU64 = AtomicU64::new(0);
static OF: AtomicU64 = AtomicU64::new(0);
static LOOKING: AtomicBool = AtomicBool::new(false);
pub fn looking() -> bool { LOOKING.load(Ordering::SeqCst) }
pub fn getting() -> Option<(u64, u64)> { let g = GOT.load(Ordering::SeqCst); (g > 0).then(|| (g, OF.load(Ordering::SeqCst))) }

/// The same as `get`, for something big: it counts as it goes, and a slow line has time to finish
fn fetch(url: &str, limit: u64) -> Res<Vec<u8>> {
    struct Done;
    impl Drop for Done { fn drop(&mut self) { GOT.store(0, Ordering::SeqCst); OF.store(0, Ordering::SeqCst); } }
    let _done = Done;
    let a: ureq::Agent = ureq::Agent::config_builder().timeout_connect(Some(Duration::from_secs(10))).timeout_global(Some(Duration::from_secs(1200))).https_only(true).user_agent("undersong-updater").build().into();
    let mut r = a.get(url).call()?;
    OF.store(r.body().content_length().unwrap_or(0), Ordering::SeqCst);
    let mut f = r.body_mut().with_config().limit(limit).reader();
    let (mut out, mut b) = (Vec::new(), vec![0u8; 64 << 10]);
    loop { let n = f.read(&mut b)?; if n == 0 { break } out.extend_from_slice(&b[..n]); GOT.store(out.len() as u64, Ordering::SeqCst); }
    Ok(out)
}

/// "2026-12-25T04:34:00Z" as seconds since 1970
pub fn seconds(s: &str) -> Option<i64> {
    let n = |a: usize, b: usize| s.get(a..b)?.parse::<i64>().ok();
    let (y, m, d) = (n(0, 4)?, n(5, 7)?, n(8, 10)?);
    let y2 = if m <= 2 { y - 1 } else { y };
    let (era, doy) = (y2.div_euclid(400), (153 * (m + if m > 2 { -3 } else { 9 }) + 2) / 5 + d - 1);
    let yoe = y2 - era * 400;
    let days = era * 146_097 + yoe * 365 + yoe / 4 - yoe / 100 + doy - 719_468;
    Some(days * 86_400 + n(11, 13)? * 3600 + n(14, 16)? * 60 + n(17, 19)?)
}
pub fn version(s: &str) -> Option<(u32, u32, u32)> {
    let mut i = s.trim().trim_start_matches('v').split('.').map(|x| x.parse::<u32>().ok());
    Some((i.next()??, i.next()??, i.next()??))
}
pub fn mine() -> (u32, u32, u32) { version(env!("CARGO_PKG_VERSION")).unwrap() }

/// the game last downloaded, if it is newer than the one packed into this program
fn kept(dir: &Path) -> Option<Pack> {
    let j: Value = serde_json::from_slice(&fs::read(dir.join("game.json")).ok()?).ok()?;
    let time = j["time"].as_i64().filter(|t| *t > files::PACKED)?;
    let p = Pack::open(&fs::read(dir.join("game.zip")).ok()?, j["id"].as_str()?, time).ok()?;
    p.fits(mine()).then_some(p)
}

fn game(dir: &Path) -> Res<()> {
    let j: Value = serde_json::from_slice(&get(&format!("https://api.github.com/repos/{REPO}/commits/main"), 8 << 20, 10)?)?;
    let id = j["sha"].as_str().filter(|s| s.len() == 40 && s.bytes().all(|b| b.is_ascii_hexdigit())).ok_or("no commit")?;
    let time = j["commit"]["committer"]["date"].as_str().and_then(seconds).ok_or("no date")?;
    if time <= files::newest() { return Ok(()) }
    let zip = fetch(&format!("https://codeload.github.com/{REPO}/zip/{id}"), 64 << 20)?;
    let p = Pack::open(&zip, id, time)?;
    if !p.fits(mine()) { return Err("needs a newer Undersong.exe".into()) }
    // the note is removed first and written last, so half a download is never mistaken for a game
    let _ = fs::remove_file(dir.join("game.json"));
    fs::write(dir.join("game.zip"), &zip)?;
    fs::write(dir.join("game.json"), json!({"id": id, "time": time}).to_string())?;
    files::offer(p);
    Ok(())
}

fn digest(b: &[u8]) -> String { Sha256::digest(b).iter().map(|x| format!("{x:02x}")).collect() }

fn program() -> Res<()> {
    if NEW_EXE.load(Ordering::SeqCst) { return Ok(()) }
    let j: Value = serde_json::from_slice(&get(&format!("https://api.github.com/repos/{REPO}/releases/latest"), 4 << 20, 10)?)?;
    let v = j["tag_name"].as_str().and_then(version).ok_or("no version")?;
    if v < mine() { return Ok(()) }
    let a = j["assets"].as_array().and_then(|a| a.iter().find(|x| x["name"] == "Undersong.exe")).ok_or("no program")?;
    let want = a["digest"].as_str().and_then(|d| d.strip_prefix("sha256:")).ok_or("no digest")?.to_lowercase();
    let me = std::env::current_exe()?;
    // the same version, published again: newer than this one, and not this one
    if v == mine() && (a["updated_at"].as_str().and_then(seconds).is_none_or(|t| t <= files::PACKED) || digest(&fs::read(&me)?) == want) { return Ok(()) }
    let b = fetch(&format!("https://github.com/{REPO}/releases/download/{}/Undersong.exe", j["tag_name"].as_str().unwrap()), 200 << 20)?;
    if digest(&b) != want || !b.starts_with(b"MZ") { return Err("the download was damaged".into()) }
    swap(&me, &b)?;
    NEW_EXE.store(true, Ordering::SeqCst);
    Ok(())
}
/// Windows lets a running program be renamed, not overwritten
fn swap(me: &Path, b: &[u8]) -> Res<()> {
    let (new, old) = (me.with_extension("new"), me.with_extension("old"));
    fs::write(&new, b)?;
    let _ = fs::remove_file(&old);
    fs::rename(me, &old)?;
    if let Err(e) = fs::rename(&new, me) { let _ = fs::rename(&old, me); return Err(e.into()) }
    Ok(())
}

static BUSY: Mutex<()> = Mutex::new(());
static SAID: Mutex<String> = Mutex::new(String::new());
/// what the last look found, for the title screen: empty when all is well
pub fn said() -> String { SAID.lock().unwrap().clone() }

/// true from now until the look is over, whichever way it ends
struct Look;
impl Look { fn new() -> Look { LOOKING.store(true, Ordering::SeqCst); Look } }
impl Drop for Look { fn drop(&mut self) { LOOKING.store(false, Ordering::SeqCst); } }

/// Looks now, without making anybody wait for it. One look at a time: a second one asked for meanwhile is the same look
pub fn look() {
    if DIR.get().is_none() || LOOKING.swap(true, Ordering::SeqCst) { return }
    std::thread::spawn(check);
}
fn check() {
    let Some(dir) = DIR.get() else { return };
    let _one = BUSY.lock().unwrap_or_else(|e| e.into_inner());
    let _look = Look::new();
    let mut bad = String::new();
    let mut say = String::new();
    // the program first: a new game may be waiting for it
    for (n, r) in [("program", program()), ("game", game(dir))] { say += &format!("{n}: {}\n", match r { Ok(()) => "up to date".into(), Err(e) => { bad = e.to_string(); e.to_string() } }); }
    *SAID.lock().unwrap() = bad;
    let _ = fs::write(dir.join("update.log"), say);
}

/// Uses what was downloaded before, then looks for something newer. Waits a few seconds for that first look, so
/// opening the game after a push plays the new one straight away; offline or slow, it opens without it.
pub fn start(dir: &Path, wait: Duration) {
    let _ = DIR.set(dir.to_path_buf());
    if let Ok(me) = std::env::current_exe() { let _ = fs::remove_file(me.with_extension("old")); }
    if let Some(p) = kept(dir) { files::offer(p); }
    if std::env::var_os("UNDERSONG_OFFLINE").is_some() { return }
    let (tx, rx) = mpsc::channel();
    std::thread::spawn(move || {
        if let Some(d) = DIR.get() { let _one = BUSY.lock().unwrap_or_else(|e| e.into_inner()); let _look = Look::new(); if let Err(e) = game(d) { let _ = fs::write(d.join("update.log"), format!("game: {e}\n")); } }
        let _ = tx.send(());
        loop { check(); std::thread::sleep(EVERY); }
    });
    let _ = rx.recv_timeout(wait);
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn dates_and_versions() {
        assert_eq!(seconds("1970-01-01T00:00:00Z"), Some(0));
        assert_eq!(seconds("2026-12-25T04:34:05Z"), Some(1_798_173_245));
        assert_eq!(seconds("2024-02-29T12:00:00Z"), Some(1_709_208_000));
        assert!(seconds("yesterday").is_none());
        assert!(version("v0.10.0") > version("0.9.9") && version("0.7").is_none());
    }
    #[test]
    fn swapping_keeps_the_old_one_until_it_works() {
        let d = std::env::temp_dir().join("undersong-swap"); let _ = fs::remove_dir_all(&d); fs::create_dir_all(&d).unwrap();
        let me = d.join("Undersong.exe"); fs::write(&me, b"one").unwrap();
        swap(&me, b"two").unwrap();
        assert_eq!(fs::read(&me).unwrap(), b"two"); assert_eq!(fs::read(d.join("Undersong.old")).unwrap(), b"one"); assert!(!d.join("Undersong.new").exists());
        fs::remove_dir_all(&d).unwrap();
    }
}
