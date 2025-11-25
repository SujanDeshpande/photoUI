import { Component } from '@angular/core'
import { CommonModule } from '@angular/common'
import { HelloComponent } from '../hello.component'
import { HealthCheckComponent } from '../health-check/health-check.component'
import { ScanComponent } from '../scan/scan.component'
import { ExplorerComponent } from '../explorer/explorer.component'
import { TaggingComponent } from '../tagging/tagging.component'
import { SidebarComponent } from './sidebar/sidebar.component'
import { HeaderComponent } from './header/header.component'
import { FooterComponent } from './footer/footer.component'
import { MainContainerComponent } from './main-container/main-container.component'
import { CenterSectionComponent } from './center-section/center-section.component'

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, HelloComponent, HealthCheckComponent, ScanComponent, ExplorerComponent, TaggingComponent, SidebarComponent, HeaderComponent, FooterComponent, MainContainerComponent, CenterSectionComponent],
  templateUrl: './layout.component.html',
  styleUrl: './layout.component.scss'
})
export class LayoutComponent {
  activeSection: 'health' | 'scan' | 'explorer' | 'tagging' = 'health'
  sideMenuOpen = true

  toggleSideMenu() {
    this.sideMenuOpen = !this.sideMenuOpen
  }

  selectSection(section: 'health' | 'scan' | 'explorer' | 'tagging') {
    this.activeSection = section
  }
}

