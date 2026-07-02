import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h2>Dashboard</h2>
    <div class="cards">
      <div class="card"><div class="num">128</div><div class="label">Total Employees</div></div>
      <div class="card"><div class="num">6</div><div class="label">Departments</div></div>
      <div class="card"><div class="num">14</div><div class="label">Pending Leave Requests</div></div>
      <div class="card"><div class="num">92%</div><div class="label">Attendance Today</div></div>
    </div>
    <p class="hint">This is a starter dashboard. Wire this up to real report endpoints as you build out the Reports/Analytics module.</p>
  `,
  styles: [`
    h2 { margin-top: 0; }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 16px; margin: 20px 0; }
    .card { background: #fff; border-radius: 10px; padding: 18px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
    .num { font-size: 28px; font-weight: 700; color: #3b4fa8; }
    .label { font-size: 13px; color: #6b7280; margin-top: 4px; }
    .hint { color: #9ca3af; font-size: 13px; }
  `]
})
export class DashboardComponent {}
