# Pulse Official Desktop Messenger (`pulse-desktop`)

Cross-platform desktop messaging application built with **Tauri v2 (Rust Backend)** and **React 18 / TypeScript / Tailwind CSS**.

## 🚀 Features

- **Tauri v2 Native Architecture**: Low RAM footprint, instant launch times, and native OS APIs.
- **System Tray Integration**: Native tray menu with Quick Open, Mic Mute toggle, and status controls.
- **Dock / Taskbar Badges**: Displays live unread message counts on macOS dock and Windows taskbar.
- **Audio & Video Calling**: WebRTC calling room interface powered by LiveKit SFU.
- **Internationalization (i18n)**: English and Vietnamese translations.
- **Fail-Fast Network Bridge**: Configurable WebSocket Gateway connection.

## 🛠️ Development & Build

```bash
# Install Node dependencies
pnpm install

# Run frontend in development browser
pnpm dev

# Run Tauri desktop app with hot-reloading
pnpm tauri dev

# Build production desktop installers (.dmg, .deb, .msi)
pnpm tauri build
```

