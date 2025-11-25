export interface ElectronAPI {
  selectFolder: (options?: { title?: string; defaultPath?: string }) => Promise<string | null>
}

declare global {
  interface Window {
    electronAPI?: ElectronAPI
  }
}

export {}

