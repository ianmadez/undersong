//! The game's files, packed into the program. The page is the same `undersong.html` you can double-click; the
//! only change is that three.js comes from here instead of from the internet. A newer game downloaded by
//! `update.rs` takes the place of the packed one, always as a whole and only when the page is loaded afresh.
use axum::{body::Body, http::{header, StatusCode, Uri}, response::{IntoResponse, Response}};
use rust_embed::RustEmbed;
use std::{borrow::Cow, collections::HashMap, io::Read, sync::{Arc, RwLock}};

#[derive(RustEmbed)]
#[folder = "../"]
#[include = "undersong.html"]
#[include = "css/*"]
#[include = "js/*"]
#[include = "assets/*"]
#[include = "app/vendor/*"]
struct Game;

const CDN: &str = "https://cdn.jsdelivr.net/npm/three@0.170.0/";

/// when the packed game was made, in seconds since 1970 (see build.rs)
pub const PACKED: i64 = parse(env!("UNDERSONG_TIME"));
const fn parse(s: &str) -> i64 { let (b, mut i, mut n) = (s.as_bytes(), 0, 0i64); while i < b.len() { n = n * 10 + (b[i] - b'0') as i64; i += 1 } n }

/// one whole downloaded game
pub struct Pack { files: HashMap<String, Vec<u8>>, id: String, time: i64 }
impl Pack {
    /// Reads a GitHub archive. Only the files the page may ask for are taken, and all of them must be there.
    pub fn open(zip: &[u8], id: &str, time: i64) -> Result<Pack, Box<dyn std::error::Error + Send + Sync>> {
        let mut z = zip::ZipArchive::new(std::io::Cursor::new(zip))?;
        let (mut files, mut left) = (HashMap::new(), 200u64 << 20);
        for i in 0..z.len() {
            let mut f = z.by_index(i)?;
            let Some((_, name)) = f.name().split_once('/').map(|(a, b)| (a.to_string(), b.to_string())) else { continue };
            if f.is_dir() || !(name == "undersong.html" || name == "app/needs.txt" || ["css/", "js/", "assets/", "app/vendor/"].iter().any(|p| name.starts_with(p))) { continue }
            let mut b = Vec::new();
            (&mut f).take(left + 1).read_to_end(&mut b)?;
            left = left.checked_sub(b.len() as u64).ok_or("too big")?;
            files.insert(name, b);
        }
        let p = Pack { files, id: id.to_string(), time };
        let h = String::from_utf8(p.files.get("undersong.html").ok_or("no page")?.clone())?;
        for f in scripts(&h).ok_or("no file list")? { if !p.files.contains_key(&f) { return Err(format!("{f} is missing").into()) } }
        Ok(p)
    }
    /// `app/needs.txt` names the oldest program this game can run in
    pub fn fits(&self, mine: (u32, u32, u32)) -> bool {
        self.files.get("app/needs.txt").and_then(|b| std::str::from_utf8(b).ok()).and_then(crate::update::version).is_none_or(|v| v <= mine)
    }
}
/// every script the page loads
fn scripts(h: &str) -> Option<Vec<String>> {
    let l = &h[h.find("const files=[")?..];
    let v: Vec<String> = l[..l.find("];")?].split('\'').skip(1).step_by(2).map(|f| format!("{f}.js")).collect();
    (v.len() > 50).then_some(v)
}

struct Now { on: Option<Arc<Pack>>, next: Option<Pack> }
static NOW: RwLock<Now> = RwLock::new(Now { on: None, next: None });
pub fn offer(p: Pack) { NOW.write().unwrap().next = Some(p); }
/// a new game is waiting for the page to be loaded again
pub fn ready() -> bool { NOW.read().unwrap().next.is_some() }
pub fn newest() -> i64 { let n = NOW.read().unwrap(); n.next.as_ref().map(|p| p.time).or(n.on.as_ref().map(|p| p.time)).unwrap_or(PACKED).max(PACKED) }
/// which game is being served
pub fn id() -> String { NOW.read().unwrap().on.as_ref().map_or(env!("UNDERSONG_COMMIT").to_string(), |p| p.id.clone()).chars().take(7).collect() }
/// Called when the page itself is asked for. Never while a room is open, or guests would get a different game from the host.
pub fn turn_over() { let mut n = NOW.write().unwrap(); if let Some(p) = n.next.take() { n.on = Some(Arc::new(p)); } }
fn find(name: &str) -> Option<Cow<'static, [u8]>> {
    let on = NOW.read().unwrap().on.clone();
    match on { Some(p) => p.files.get(name).map(|b| Cow::Owned(b.clone())), None => Game::get(name).map(|f| f.data) }
}

pub async fn serve(uri: Uri) -> Response {
    let p = uri.path().trim_start_matches('/');
    let p = if p.is_empty() { "undersong.html" } else { p };
    let name = p.strip_prefix("vendor/").map(|r| format!("app/vendor/{r}")).unwrap_or_else(|| p.to_string());
    if name.starts_with("app/") && !name.starts_with("app/vendor/") { return StatusCode::NOT_FOUND.into_response(); }
    let Some(f) = find(&name) else { return StatusCode::NOT_FOUND.into_response() };
    let kind = match name.rsplit('.').next().unwrap_or("") {
        "html" => "text/html; charset=utf-8", "js" => "text/javascript; charset=utf-8", "css" => "text/css; charset=utf-8",
        "woff2" => "font/woff2", "png" => "image/png", "jpg" => "image/jpeg", "webp" => "image/webp", "ico" => "image/x-icon", _ => "application/octet-stream",
    };
    let body = if name == "undersong.html" {
        let s = String::from_utf8_lossy(&f).replace(&format!("{CDN}examples/jsm/"), "/vendor/three/jsm/").replace(&format!("{CDN}build/"), "/vendor/three/build/");
        Body::from(s)
    } else { Body::from(f.into_owned()) };
    ([(header::CONTENT_TYPE, kind), (header::CACHE_CONTROL, "no-cache"), (header::X_CONTENT_TYPE_OPTIONS, "nosniff")], body).into_response()
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn every_file_the_page_loads_is_packed_and_nothing_points_outside() {
        let h = String::from_utf8(Game::get("undersong.html").unwrap().data.into_owned()).unwrap();
        for f in scripts(&h).unwrap() { assert!(Game::get(&f).is_some(), "{f}"); }
        assert!(!h.replace(CDN, "").contains("https://"), "something still comes from the internet");
        assert!(Game::get("app/Cargo.toml").is_none() && Game::get("LORE.md").is_none());
    }
    fn zip(skip: &str, needs: &str) -> Vec<u8> {
        use std::io::Write;
        let mut z = zip::ZipWriter::new(std::io::Cursor::new(Vec::new()));
        let o = zip::write::SimpleFileOptions::default();
        for n in Game::iter().filter(|n| n.as_ref() != skip) { z.start_file(format!("undersong-abc/{n}"), o).unwrap(); z.write_all(&Game::get(&n).unwrap().data).unwrap(); }
        for (n, b) in [("LORE.md", "x"), ("app/needs.txt", needs)] { z.start_file(format!("undersong-abc/{n}"), o).unwrap(); z.write_all(b.as_bytes()).unwrap(); }
        z.finish().unwrap().into_inner()
    }
    #[test]
    fn only_whole_games_that_fit_are_taken() {
        let p = Pack::open(&zip("", "0.7.0"), "abc", 5).unwrap();
        assert!(!p.files.contains_key("LORE.md") && p.files.contains_key("app/vendor/three/build/three.module.js"));
        assert!(p.fits((0, 7, 0)) && p.fits((1, 0, 0)) && !p.fits((0, 6, 9)));
        assert!(Pack::open(&zip("js/main.js", "0.7.0"), "abc", 5).is_err());
        let z = zip("", "0.7.0"); assert!(Pack::open(&z[..z.len() / 2], "abc", 5).is_err());
    }
}
