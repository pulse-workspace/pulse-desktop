/**
 * Safe invocation bridge interfacing React with Tauri Rust backend commands.
 * Automatically detects whether the webview runtime is active.
 */

export interface DesktopInfo {
  os: string;
  arch: string;
  version: string;
}

export async function setUnreadBadge(count: number): Promise<void> {
  try {
    if ((window as any).__TAURI_INTERNALS__) {
      const { invoke } = await import("@tauri-apps/api/core");
      await invoke("set_unread_badge", { count });
    }
  } catch {
    // Non-tauri browser environment fallback
  }
}

export async function toggleMicMute(): Promise<boolean> {
  try {
    if ((window as any).__TAURI_INTERNALS__) {
      const { invoke } = await import("@tauri-apps/api/core");
      return await invoke<boolean>("toggle_mic_mute");
    }
  } catch {
    // Fallback
  }
  return false;
}

export async function getDesktopInfo(): Promise<DesktopInfo> {
  try {
    if ((window as any).__TAURI_INTERNALS__) {
      const { invoke } = await import("@tauri-apps/api/core");
      return await invoke<DesktopInfo>("get_desktop_info");
    }
  } catch {
    // Fallback
  }
  return {
    os: "macOS (Web Dev)",
    arch: "aarch64",
    version: "1.0.0",
  };
}

