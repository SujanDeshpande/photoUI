import { Component, ChangeDetectorRef } from '@angular/core'
import { HttpClient } from '@angular/common/http'
import { CommonModule } from '@angular/common'
import { finalize } from 'rxjs/operators'

@Component({
  selector: 'app-health-check',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './health-check.component.html',
  styleUrl: './health-check.component.scss'
})
export class HealthCheckComponent {
  loading = false
  result: any = null
  error: string | null = null
  private apiBase = 'http://127.0.0.1:7070'

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  checkHealth() {
    this.loading = true
    this.error = null
    this.result = null

    this.http.get<{ok: boolean, version: string}>(`${this.apiBase}/api/health`)
      .pipe(
        finalize(() => {
          this.loading = false
          this.cdr.detectChanges()
        })
      )
      .subscribe({
        next: (response) => {
          console.log('Health check response:', response)
          this.result = response
          this.error = null
        },
        error: (err) => {
          console.error('Health check error:', err)
          this.error = err.error?.error || err.message || 'Failed to connect to API'
          this.result = null
        }
      })
  }
}

