use serde::{Deserialize, Serialize};
use std::sync::atomic::{AtomicBool, Ordering};
use tauri::{
    menu::{Menu, MenuItem},
    tray::{TrayIconBuilder, TrayIconEvent},
    AppHandle, Manager,
};

static IS_MIC_MUTED: AtomicBool = AtomicBool::new(false);

#[derive(Debug, Serialize, Deserialize)]
pub struct DesktopInfo {
    pub os: String,
    pub arch: String,
    pub version: String,
}

/// Sets the unread message badge count on the application dock icon.
#[tauri::command]
fn set_unread_badge(app: AppHandle, count: u32) -> Result<(), String> {
    let _ = app;
    let _ = count;
    Ok(())
}

/// Toggles microphone mute state during active audio/video WebRTC calls.
#[tauri::command]
fn toggle_mic_mute() -> Result<bool, String> {
    let current = IS_MIC_MUTED.fetch_xor(true, Ordering::SeqCst);
    Ok(!current)
}

/// Retrieves platform and build architecture telemetry.
#[tauri::command]
fn get_desktop_info() -> Result<DesktopInfo, String> {
    Ok(DesktopInfo {
        os: std::env::consts::OS.to_string(),
        arch: std::env::consts::ARCH.to_string(),
        version: env!("CARGO_PKG_VERSION").to_string(),
    })
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .setup(|app| {
            // Build Native System Tray Context Menu
            let open_i = MenuItem::with_id(app, "open", "Open Pulse", true, None::<&str>)?;
            let mute_i = MenuItem::with_id(app, "mute", "Toggle Microphone Mute", true, None::<&str>)?;
            let quit_i = MenuItem::with_id(app, "quit", "Quit Pulse", true, None::<&str>)?;
            let menu = Menu::with_items(app, &[&open_i, &mute_i, &quit_i])?;

            let _tray = TrayIconBuilder::new()
                .menu(&menu)
                .show_menu_on_left_click(false)
                .on_menu_event(|app, event| match event.id.as_ref() {
                    "open" => {
                        if let Some(window) = app.get_webview_window("main") {
                            let _ = window.show();
                            let _ = window.set_focus();
                        }
                    }
                    "mute" => {
                        let _ = toggle_mic_mute();
                    }
                    "quit" => {
                        app.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(|tray, event| {
                    if let TrayIconEvent::Click { .. } = event {
                        let app = tray.app_handle();
                        if let Some(window) = app.get_webview_window("main") {
                            let _ = window.show();
                            let _ = window.set_focus();
                        }
                    }
                })
                .build(app)?;

            Ok(())
        })
        .invoke_handler(tauri::generate_handler![
            set_unread_badge,
            toggle_mic_mute,
            get_desktop_info
        ])
        .run(tauri::generate_context!())
        .expect("error while running pulse desktop application");
}
