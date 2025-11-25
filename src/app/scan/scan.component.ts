import { Component, ChangeDetectorRef, OnDestroy } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms'
import { interval, Subscription } from 'rxjs'
import { switchMap } from 'rxjs/operators'

interface ScanStatus {
  status: string
  totalFiles: number
  processed: number
  copied: number
  skipped: number
  failed: number
  startTime: string
  endTime: string
  currentFile: string
  error: string
}

@Component({
  selector: 'app-scan',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './scan.component.html',
  styleUrl: './scan.component.scss'
})
export class ScanComponent implements OnDestroy {
  srcFolder = ''
  destFolder = ''
  scanning = false
  scanStatus: ScanStatus | null = null
  private statusPollSubscription?: Subscription
  private apiBase = 'http://127.0.0.1:7070'

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  resetScan() {
    this.srcFolder = ''
    this.destFolder = ''
    this.scanStatus = null
    this.scanning = false
    this.stopStatusPolling()
  }

  async pickSourceFolder() {
    try {
      const folder = await this.selectFolder({ title: 'Select Source Folder' })
      if (folder) {
        this.srcFolder = folder
        this.cdr.detectChanges()
      }
    } catch (error) {
      console.error('Error picking source folder:', error)
    }
  }

  async pickDestFolder() {
    try {
      const folder = await this.selectFolder({ title: 'Select Destination Folder' })
      if (folder) {
        this.destFolder = folder
        this.cdr.detectChanges()
      }
    } catch (error) {
      console.error('Error picking destination folder:', error)
    }
  }

  private async selectFolder(options?: { title?: string; defaultPath?: string }): Promise<string | null> {
    // Check if we're in Electron
    if (typeof window !== 'undefined' && (window as any).electronAPI) {
      return await (window as any).electronAPI.selectFolder(options)
    }
    // Fallback for web browser (prompt)
    const folder = prompt(options?.title || 'Enter folder path:', options?.defaultPath || '')
    return folder || null
  }

  startScan() {
    if (!this.srcFolder || !this.destFolder) {
      return
    }

    this.scanning = true
    this.scanStatus = null

    this.http.post(`${this.apiBase}/api/scan`, {
      src: this.srcFolder,
      dest: this.destFolder
    }).subscribe({
      next: () => {
        this.scanning = false
        // Start polling for status
        this.startStatusPolling()
        // Also fetch status immediately
        this.fetchStatus()
      },
      error: (err) => {
        console.error('Scan error:', err)
        this.scanning = false
        this.scanStatus = {
          status: 'error',
          totalFiles: 0,
          processed: 0,
          copied: 0,
          skipped: 0,
          failed: 0,
          startTime: new Date().toISOString(),
          endTime: new Date().toISOString(),
          currentFile: '',
          error: err.error?.error || err.message || 'Failed to start scan'
        }
        this.cdr.detectChanges()
      }
    })
  }

  fetchStatus() {
    this.http.get<ScanStatus>(`${this.apiBase}/api/scan/status`).subscribe({
      next: (status) => {
        this.scanStatus = status
        this.cdr.detectChanges()
      },
      error: (err) => {
        console.error('Status fetch error:', err)
      }
    })
  }

  startStatusPolling() {
    // Stop any existing polling
    this.stopStatusPolling()

    // Start polling every second
    this.statusPollSubscription = interval(1000)
      .pipe(
        switchMap(() => this.http.get<ScanStatus>(`${this.apiBase}/api/scan/status`))
      )
      .subscribe({
        next: (status) => {
          this.scanStatus = status
          this.cdr.detectChanges()

          // Stop polling if scan is completed or error (but keep showing status)
          if (status.status === 'completed' || status.status === 'error') {
            this.stopStatusPolling()
          }
        },
        error: (err) => {
          console.error('Status polling error:', err)
          // Don't stop polling on error, keep trying
        }
      })
  }

  stopStatusPolling() {
    if (this.statusPollSubscription) {
      this.statusPollSubscription.unsubscribe()
      this.statusPollSubscription = undefined
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'completed': return 'green'
      case 'error': return 'red'
      case 'running':
      case 'processing': return 'blue'
      default: return 'gray'
    }
  }

  getProgressPercentage(): number {
    if (!this.scanStatus || this.scanStatus.totalFiles === 0) {
      return 0
    }
    return Math.round((this.scanStatus.processed / this.scanStatus.totalFiles) * 100)
  }

  ngOnDestroy() {
    this.stopStatusPolling()
  }
}

