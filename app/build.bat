@echo off
rem Builds Undersong.exe and puts it next to undersong.html. Needs Rust (rustup.rs).
rem The working files go outside OneDrive, because there are thousands of them.
cd /d "%~dp0"
if not defined CARGO_TARGET_DIR set CARGO_TARGET_DIR=%LOCALAPPDATA%\undersong-build
cargo build --release || (pause & exit /b 1)
copy /y "%CARGO_TARGET_DIR%\release\undersong.exe" "..\Undersong.exe" || (echo Close the game first, then try again. & pause & exit /b 1)
echo Done: Undersong.exe
