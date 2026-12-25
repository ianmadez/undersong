//! Which graphics card draws the game. A page cannot choose one on Windows: it is decided by how the browser inside the
//! window is started, so the choice is a small file read at launch, and a new one takes effect the next time.
use std::{fs, path::Path};
use windows::Win32::Graphics::Dxgi::{CreateDXGIFactory1, IDXGIAdapter1, IDXGIFactory6, DXGI_ADAPTER_FLAG_SOFTWARE, DXGI_GPU_PREFERENCE, DXGI_GPU_PREFERENCE_HIGH_PERFORMANCE, DXGI_GPU_PREFERENCE_MINIMUM_POWER};

/// the fast one, chosen by Windows
pub const AUTO: &str = "auto";
pub const FAST: &str = "fast";
pub const SAVER: &str = "saver";

fn known(s: &str) -> &'static str { match s.trim() { SAVER => SAVER, FAST => FAST, _ => AUTO } }

/// What the player picked. Auto until they say otherwise.
pub fn picked(dir: &Path) -> &'static str { known(&fs::read_to_string(dir.join("gpu")).unwrap_or_default()) }
pub fn pick(dir: &Path, want: &str) -> bool { [AUTO, FAST, SAVER].contains(&want) && fs::write(dir.join("gpu"), want).is_ok() }

/// The switch to start the window with. Every window that shares one save folder has to be started the same way, or
/// Windows refuses to open it, so a second copy of the game copies the first.
pub fn switch(dir: &Path, first: bool) -> &'static str {
    let now = dir.join("gpu-now");
    let s = if first { let s = picked(dir); let _ = fs::write(&now, s); Some(s) } else { fs::read_to_string(&now).ok().map(|s| known(&s)) };
    match s { Some(SAVER) => " --force_low_power_gpu", Some(_) => " --force_high_performance_gpu", None => "" }
}

/// The names of the fastest card and the one that uses least power. The same name twice means there is nothing to choose.
pub fn names() -> Option<(String, String)> {
    let first = |p: DXGI_GPU_PREFERENCE| unsafe {
        let f: IDXGIFactory6 = CreateDXGIFactory1().ok()?;
        (0..8).find_map(|i| {
            let a: IDXGIAdapter1 = f.EnumAdapterByGpuPreference(i, p).ok()?;
            let d = a.GetDesc1().ok()?;
            if d.Flags & DXGI_ADAPTER_FLAG_SOFTWARE.0 as u32 != 0 { return None; }
            let n = d.Description.iter().position(|c| *c == 0).unwrap_or(d.Description.len());
            Some(String::from_utf16_lossy(&d.Description[..n]).replace("(TM)", "").replace("(R)", "").trim().to_string())
        })
    };
    Some((first(DXGI_GPU_PREFERENCE_HIGH_PERFORMANCE)?, first(DXGI_GPU_PREFERENCE_MINIMUM_POWER)?))
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn choice_is_kept_and_a_second_window_copies_the_first() {
        let d = std::env::temp_dir().join(format!("undersong-gpu-{}", std::process::id()));
        fs::create_dir_all(&d).unwrap();
        assert_eq!(switch(&d, false), "", "an older copy left no note");
        assert_eq!(switch(&d, true), " --force_high_performance_gpu");
        assert!(pick(&d, SAVER) && !pick(&d, "--evil"));
        assert_eq!(picked(&d), SAVER);
        assert_eq!(switch(&d, false), " --force_high_performance_gpu", "the first window is still running on the old choice");
        assert_eq!(switch(&d, true), " --force_low_power_gpu");
        fs::remove_dir_all(&d).unwrap();
    }
    #[test]
    fn names_are_readable() { if let Some((a, b)) = names() { println!("{a} | {b}"); assert!(!a.is_empty() && !b.is_empty()); } }
}
