import { Component, Input, Output, EventEmitter } from '@angular/core'
import { CommonModule } from '@angular/common'
import { MenuToggleButtonComponent } from './menu-toggle-button/menu-toggle-button.component'
import { HeaderTitleComponent } from './header-title/header-title.component'

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, MenuToggleButtonComponent, HeaderTitleComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})
export class HeaderComponent {
  @Input() sideMenuOpen: boolean = true
  
  @Output() toggleMenu = new EventEmitter<void>()

  onToggleMenu() {
    this.toggleMenu.emit()
  }
}

