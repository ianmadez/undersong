use std::{process::Command, time::{SystemTime, UNIX_EPOCH}};

/// Notes which commit the packed game is, and when it was made, so a download can be compared with it.
/// With changes that are not committed yet it counts as made now.
fn main() {
    let git = |a: &[&str]| Command::new("git").args(a).output().ok().filter(|o| o.status.success()).map(|o| String::from_utf8_lossy(&o.stdout).trim().to_string());
    let game = ["status", "--porcelain", "--", "../js", "../css", "../assets", "../undersong.html", "vendor"];
    let clean = git(&game).is_some_and(|s| s.is_empty());
    let now = SystemTime::now().duration_since(UNIX_EPOCH).unwrap().as_secs().to_string();
    let (id, time) = match (clean, git(&["rev-parse", "HEAD"]), git(&["log", "-1", "--format=%ct"])) { (true, Some(i), Some(t)) => (i, t), _ => ("local".into(), now) };
    println!("cargo:rustc-env=UNDERSONG_COMMIT={id}");
    println!("cargo:rustc-env=UNDERSONG_TIME={time}");
    for p in ["../js", "../css", "../assets", "../undersong.html", "vendor", "../.git/logs/HEAD", "build.rs"] { println!("cargo:rerun-if-changed={p}"); }
    tauri_build::build()
}
