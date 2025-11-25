import { Component } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FooterContentComponent } from './footer-content/footer-content.component'

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [CommonModule, FooterContentComponent],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.scss'
})
export class FooterComponent {
}

