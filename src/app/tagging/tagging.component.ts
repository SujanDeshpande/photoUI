import { Component, OnInit, ChangeDetectorRef, HostListener } from '@angular/core'
import { HttpClient, HttpParams } from '@angular/common/http'
import { CommonModule } from '@angular/common'
import { FormsModule } from '@angular/forms'

interface OutcomingFile {
  id: number
  name: string
  size: number
  modifiedAt: string
  srcPath: string
  destPath: string
  copiedAt: string
  fileType: string
  metadata: string
  thumbnailPath?: string
  tags?: string[]
}

@Component({
  selector: 'app-tagging',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './tagging.component.html',
  styleUrl: './tagging.component.scss'
})
export class TaggingComponent implements OnInit {
  files: OutcomingFile[] = []
  loading = false
  error: string | null = null
  currentPage = 1
  pageSize = 50
  hasMore = true
  totalCount = 0
  totalPages = 0
  selectedFile: OutcomingFile | null = null
  parsedMetadata: any = null
  currentTags: string[] = []
  newTag: string = ''
  savingTags: boolean = false
  apiResponse: any = null
  apiError: string | null = null
  private apiBase = 'http://127.0.0.1:7070'

  constructor(
    private http: HttpClient,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.loadFiles()
  }

  loadFiles() {
    this.loading = true
    this.error = null

    const offset = (this.currentPage - 1) * this.pageSize
    const params = new HttpParams()
      .set('offset', offset.toString())
      .set('limit', this.pageSize.toString())

    this.http.get<OutcomingFile[]>(`${this.apiBase}/api/outcoming`, { params })
      .subscribe({
        next: (data) => {
          this.files = data
          this.hasMore = data.length === this.pageSize
          // Estimate total pages based on whether there are more pages
          if (!this.hasMore && data.length > 0) {
            // This is likely the last page
            this.totalPages = this.currentPage
          } else if (this.hasMore) {
            // There are more pages, but we don't know the exact total
            this.totalPages = 0
          }
          this.loading = false
          this.cdr.detectChanges()
        },
        error: (err) => {
          this.error = err.error?.error || err.message || 'Failed to load files'
          this.loading = false
          this.cdr.detectChanges()
        }
      })
  }

  goToPage(page: number) {
    if (page >= 1 && !this.loading && (this.totalPages === 0 || page <= this.totalPages)) {
      this.currentPage = page
      this.loadFiles()
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  getPageNumbers(): number[] {
    const pages: number[] = []
    const maxPages = 5 // Show up to 5 page numbers
    let startPage = Math.max(1, this.currentPage - Math.floor(maxPages / 2))
    let endPage = startPage + maxPages - 1

    if (this.totalPages > 0) {
      endPage = Math.min(endPage, this.totalPages)
      startPage = Math.max(1, endPage - maxPages + 1)
    } else {
      // If we don't know total pages, show pages around current
      // Don't show page numbers beyond current if we don't know if there are more
      if (!this.hasMore && this.files.length > 0) {
        // We're on the last page, so limit to current page
        endPage = this.currentPage
        startPage = Math.max(1, endPage - maxPages + 1)
      }
    }

    for (let i = startPage; i <= endPage; i++) {
      pages.push(i)
    }

    return pages
  }

  selectFile(file: OutcomingFile) {
    this.selectedFile = file
    this.currentTags = file.tags ? [...file.tags] : []
    this.newTag = ''
    this.parseMetadata()
  }

  closeDialog() {
    this.selectedFile = null
    this.parsedMetadata = null
    this.currentTags = []
    this.newTag = ''
    this.apiResponse = null
    this.apiError = null
  }

  addTag() {
    if (this.newTag.trim() && !this.currentTags.includes(this.newTag.trim())) {
      this.currentTags.push(this.newTag.trim())
      this.newTag = ''
    }
  }

  removeTag(tag: string) {
    this.currentTags = this.currentTags.filter(t => t !== tag)
  }

  saveTags() {
    if (!this.selectedFile) return

    this.savingTags = true
    this.apiResponse = null
    this.apiError = null
    
    this.http.post(`${this.apiBase}/api/outcoming/${this.selectedFile.id}/tags`, {
      tags: this.currentTags
    }).subscribe({
      next: (response: any) => {
        // Update the file in the files array
        const fileIndex = this.files.findIndex(f => f.id === this.selectedFile!.id)
        if (fileIndex !== -1) {
          this.files[fileIndex].tags = [...this.currentTags]
        }
        // Update selectedFile
        if (this.selectedFile) {
          this.selectedFile.tags = [...this.currentTags]
        }
        this.apiResponse = response
        this.savingTags = false
        this.cdr.detectChanges()
      },
      error: (err) => {
        console.error('Error saving tags:', err)
        this.apiError = err.error?.error || err.message || 'Unknown error'
        this.savingTags = false
        this.cdr.detectChanges()
      }
    })
  }

  onTagInputKeydown(event: KeyboardEvent) {
    if (event.key === 'Enter') {
      event.preventDefault()
      this.addTag()
    }
  }

  @HostListener('document:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent) {
    if (!this.selectedFile) return
    
    if (event.key === 'Escape') {
      this.closeDialog()
    } else if (event.key === 'ArrowLeft' && this.canNavigatePrev()) {
      this.navigateFile('prev')
    } else if (event.key === 'ArrowRight' && this.canNavigateNext()) {
      this.navigateFile('next')
    }
  }

  canNavigatePrev(): boolean {
    if (!this.selectedFile) return false
    const currentIndex = this.files.findIndex(f => f.id === this.selectedFile!.id)
    return currentIndex > 0 || this.currentPage > 1
  }

  canNavigateNext(): boolean {
    if (!this.selectedFile) return false
    const currentIndex = this.files.findIndex(f => f.id === this.selectedFile!.id)
    return currentIndex < this.files.length - 1 || this.hasMore
  }

  navigateFile(direction: 'prev' | 'next') {
    if (!this.selectedFile) return
    
    const currentIndex = this.files.findIndex(f => f.id === this.selectedFile!.id)
    if (currentIndex === -1) return

    if (direction === 'next') {
      const newIndex = currentIndex + 1
      if (newIndex >= this.files.length) {
        // Need to load next page
        if (this.hasMore) {
          const nextPage = this.currentPage + 1
          this.currentPage = nextPage
          this.loadFiles()
          // After loading, select the first file of the new page
          setTimeout(() => {
            if (this.files.length > 0) {
              this.selectFile(this.files[0])
            }
          }, 100)
          return
        }
        return
      }
      this.selectFile(this.files[newIndex])
    } else {
      const newIndex = currentIndex - 1
      if (newIndex < 0) {
        // Need to load previous page
        if (this.currentPage > 1) {
          const prevPage = this.currentPage - 1
          this.currentPage = prevPage
          this.loadFiles()
          // After loading, select the last file of the new page
          setTimeout(() => {
            if (this.files.length > 0) {
              this.selectFile(this.files[this.files.length - 1])
            }
          }, 100)
          return
        }
        return
      }
      this.selectFile(this.files[newIndex])
    }
  }

  parseMetadata() {
    try {
      if (this.selectedFile && this.selectedFile.metadata && this.selectedFile.metadata !== '{}') {
        this.parsedMetadata = JSON.parse(this.selectedFile.metadata)
      } else {
        this.parsedMetadata = null
      }
    } catch (e) {
      console.error('Error parsing metadata:', e)
      this.parsedMetadata = null
    }
  }

  copyToClipboard(text: string) {
    navigator.clipboard.writeText(text).then(() => {
      // Could show a toast notification here
    }).catch(err => {
      console.error('Failed to copy:', err)
    })
  }

  getFileUrl(filePath: string): string {
    const encodedPath = encodeURIComponent(filePath)
    return `${this.apiBase}/api/files/${encodedPath}`
  }

  getMetadataKeys(): string[] {
    if (!this.parsedMetadata) return []
    return Object.keys(this.parsedMetadata)
  }

  formatMetadataKey(key: string): string {
    return key
      .replace(/([A-Z])/g, ' $1')
      .replace(/^./, str => str.toUpperCase())
      .trim()
  }

  formatMetadataValue(value: any): string {
    if (value === null || value === undefined) return 'N/A'
    if (typeof value === 'object') {
      return JSON.stringify(value, null, 2)
    }
    return String(value)
  }

  isComplexValue(value: any): boolean {
    return typeof value === 'object' && value !== null && !Array.isArray(value)
  }

  getThumbnailUrl(file: OutcomingFile): string | null {
    if (file.thumbnailPath) {
      const encodedPath = encodeURIComponent(file.thumbnailPath)
      return `${this.apiBase}/api/thumbnails/${encodedPath}`
    }
    return null
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 B'
    const k = 1024
    const sizes = ['B', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
  }

  formatDate(dateString: string): string {
    try {
      const date = new Date(dateString)
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    } catch {
      return dateString
    }
  }

  trackByFileId(index: number, file: OutcomingFile): number {
    return file.id
  }

  onImageError(event: any) {
    event.target.style.display = 'none'
  }
}
