import { Component, Input, Output, EventEmitter } from '@angular/core'
import { CommonModule } from '@angular/common'

@Component({
  selector: 'app-menu-toggle-button',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './menu-toggle-button.component.html',
  styleUrl: './menu-toggle-button.component.scss'
})
export class MenuToggleButtonComponent {
  @Input() isOpen: boolean = true
  
  @Output() clicked = new EventEmitter<void>()

  onClick() {
    this.clicked.emit()
  }
}

