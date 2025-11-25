import { Component, Input, Output, EventEmitter } from '@angular/core'
import { CommonModule } from '@angular/common'

@Component({
  selector: 'app-sidebar-menu-item',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './sidebar-menu-item.component.html',
  styleUrl: './sidebar-menu-item.component.scss'
})
export class SidebarMenuItemComponent {
  @Input() label: string = ''
  @Input() icon: string = ''
  @Input() isActive: boolean = false
  
  @Output() clicked = new EventEmitter<void>()

  onClick() {
    this.clicked.emit()
  }
}

