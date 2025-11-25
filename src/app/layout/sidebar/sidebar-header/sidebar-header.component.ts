import { Component, Input, Output, EventEmitter } from '@angular/core'
import { CommonModule } from '@angular/common'

@Component({
  selector: 'app-sidebar-header',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sidebar-header.component.html',
  styleUrl: './sidebar-header.component.scss'
})
export class SidebarHeaderComponent {
  @Input() title: string = 'Menu'
  
  @Output() close = new EventEmitter<void>()

  onClose() {
    this.close.emit()
  }
}

