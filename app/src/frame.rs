//! How the window sits on the screen: a window, full screen, or a window with no frame that covers the screen.
//! Kept in a small file, so the game opens the way it was left.
use std::{fs, path::Path};
use tauri::{LogicalSize, WebviewWindow};

const MODES: [&str; 3] = ["window", "full", "borderless"];
fn known(s: &str) -> Option<&'static str> { MODES.into_iter().find(|m| *m == s.trim()) }
/// What was picked. Until then the frameless window that covers the screen
pub fn picked(dir: &Path) -> &'static str { fs::read_to_string(dir.join("window")).ok().and_then(|s| known(&s)).unwrap_or("borderless") }

pub fn pick(dir: &Path, w: &WebviewWindow, want: &str) -> bool {
    let Some(m) = known(want) else { return false };
    put(w, m).is_ok() && fs::write(dir.join("window"), m).is_ok()
}

pub fn put(w: &WebviewWindow, mode: &str) -> tauri::Result<()> {
    w.set_fullscreen(mode == "full")?;
    if mode == "full" { return Ok(()) }
    let bare = mode == "borderless";
    w.unmaximize()?;
    w.set_decorations(!bare)?;
    // the shadow of a frameless window is a thin line of the desktop along its edges
    w.set_shadow(!bare)?;
    if bare {
        if let Some(m) = w.current_monitor()? { w.set_position(*m.position())?; w.set_size(*m.size())?; }
    } else {
        w.set_size(LogicalSize::new(1280.0, 760.0))?;
        w.center()?;
    }
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn only_known_modes() {
        let d = std::env::temp_dir().join(format!("undersong-window-{}", std::process::id()));
        fs::create_dir_all(&d).unwrap();
        assert_eq!(picked(&d), "borderless");
        fs::write(d.join("window"), "full\n").unwrap(); assert_eq!(picked(&d), "full");
        fs::write(d.join("window"), "sideways").unwrap(); assert_eq!(picked(&d), "borderless");
        fs::remove_dir_all(&d).unwrap();
    }
}
