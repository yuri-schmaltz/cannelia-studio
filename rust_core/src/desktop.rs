//! Tauri-ready desktop shell configuration and lifecycle contract for H3 Studio.

#[derive(Debug, Clone, PartialEq, Eq)]
pub struct DesktopConfig {
    pub studio_port: u16,
    pub comfy_port: u16,
    pub single_gpu_lock: bool,
    pub auto_start_backend: bool,
}

impl Default for DesktopConfig {
    fn default() -> Self {
        Self {
            studio_port: 42003,
            comfy_port: 8188,
            single_gpu_lock: true,
            auto_start_backend: true,
        }
    }
}

impl DesktopConfig {
    pub fn studio_url(&self) -> String {
        format!("http://127.0.0.1:{}", self.studio_port)
    }

    pub fn comfy_url(&self) -> String {
        format!("http://127.0.0.1:{}", self.comfy_port)
    }
}
