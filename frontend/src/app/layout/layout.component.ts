import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { NavItem } from '../core/models/models';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.css']
})
export class LayoutComponent {
  sidebarOpen = true;

  navItems: NavItem[] = [
    { label: 'Dashboard', icon: '🏠', route: '/dashboard' },
    {
      label: 'Employee', icon: '👤', expanded: true, children: [
        { label: 'Employee List', icon: '•', route: '/employees' },
        { label: 'Organization Chart', icon: '•', route: '/employees' }
      ]
    },
    {
      label: 'Organization', icon: '🏢', children: [
        { label: 'Departments', icon: '•', route: '/departments' },
        { label: 'Teams', icon: '•', route: '/departments' },
        { label: 'Roles & Permissions', icon: '•', route: '/departments' }
      ]
    },
    {
      label: 'Work', icon: '📋', children: [
        { label: 'Daily Work Log', icon: '•', route: '/dashboard' },
        { label: 'Timesheets', icon: '•', route: '/dashboard' },
        { label: 'Projects', icon: '•', route: '/dashboard' },
        { label: 'Tasks', icon: '•', route: '/dashboard' },
        { label: 'Goals', icon: '•', route: '/dashboard' }
      ]
    },
    {
      label: 'Attendance', icon: '🕒', children: [
        { label: 'Check-In / Out', icon: '•', route: '/attendance' },
        { label: 'Attendance History', icon: '•', route: '/attendance' },
        { label: 'Shifts', icon: '•', route: '/attendance' },
        { label: 'Holidays', icon: '•', route: '/attendance' }
      ]
    },
    {
      label: 'Leave', icon: '🌴', children: [
        { label: 'Apply Leave', icon: '•', route: '/leave' },
        { label: 'Leave Balance', icon: '•', route: '/leave' },
        { label: 'Approvals', icon: '•', route: '/leave' }
      ]
    },
    { label: 'Learning', icon: '📚', route: '/dashboard' },
    { label: 'Assets', icon: '💻', route: '/dashboard' },
    { label: 'Finance', icon: '💰', route: '/dashboard' },
    { label: 'Support', icon: '🎫', route: '/dashboard' },
    { label: 'Communication', icon: '📢', route: '/dashboard' },
    { label: 'Reports', icon: '📊', route: '/dashboard' },
    { label: 'Administration', icon: '⚙', route: '/dashboard' },
  ];

  constructor(private authService: AuthService, private router: Router) {}

  get currentUser() {
    return this.authService.getCurrentUser();
  }

  toggle(item: NavItem): void {
    if (item.children) {
      item.expanded = !item.expanded;
    }
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }
}
