import { Component, Input, Output, EventEmitter } from '@angular/core'
import { CommonModule } from '@angular/common'
import { SidebarHeaderComponent } from './sidebar-header/sidebar-header.component'
import { SidebarMenuItemComponent } from './sidebar-menu-item/sidebar-menu-item.component'

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, SidebarHeaderComponent, SidebarMenuItemComponent],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {
  @Input() isOpen: boolean = true
  @Input() activeSection: 'health' | 'scan' | 'explorer' | 'tagging' = 'health'
  
  @Output() close = new EventEmitter<void>()
  @Output() sectionSelected = new EventEmitter<'health' | 'scan' | 'explorer' | 'tagging'>()

  onClose() {
    this.close.emit()
  }

  onSelectSection(section: 'health' | 'scan' | 'explorer' | 'tagging') {
    this.sectionSelected.emit(section)
  }
}

