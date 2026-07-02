import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AttendanceService } from '../../core/services/attendance.service';
import { AuthService } from '../../core/services/auth.service';
import { AttendanceRecord } from '../../core/models/models';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [CommonModule],
  template: `
    <h2>Attendance</h2>
    <div class="checkin-card">
      <button class="btn-primary" (click)="checkIn()">Check In</button>
      <button class="btn-secondary" (click)="checkOut()">Check Out</button>
      <span class="msg" *ngIf="message">{{ message }}</span>
    </div>

    <div class="table-card">
      <table>
        <thead><tr><th>Date</th><th>Check In</th><th>Check Out</th><th>Status</th></tr></thead>
        <tbody>
          <tr *ngFor="let a of history">
            <td>{{ a.workDate }}</td>
            <td>{{ a.checkIn ? (a.checkIn | date:'short') : '-' }}</td>
            <td>{{ a.checkOut ? (a.checkOut | date:'short') : '-' }}</td>
            <td>{{ a.status }}</td>
          </tr>
          <tr *ngIf="history.length === 0"><td colspan="4" class="empty">No attendance records yet.</td></tr>
        </tbody>
      </table>
    </div>
  `,
  styles: [`
    .checkin-card { display: flex; align-items: center; gap: 12px; margin: 16px 0 20px; }
    .btn-primary { background: #3b4fa8; color: #fff; border: none; padding: 10px 18px; border-radius: 6px; font-weight: 600; }
    .btn-secondary { background: #fff; border: 1px solid #d1d5db; padding: 10px 18px; border-radius: 6px; }
    .msg { color: #16794c; font-size: 13px; }
    .table-card { background: #fff; border-radius: 10px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th { text-align: left; padding: 12px 16px; background: #f9fafb; color: #6b7280; border-bottom: 1px solid #e5e7eb; }
    td { padding: 12px 16px; border-bottom: 1px solid #f1f2f4; }
    .empty { text-align: center; color: #9ca3af; padding: 30px; }
  `]
})
export class AttendanceComponent implements OnInit {
  history: AttendanceRecord[] = [];
  message = '';
  employeeId = 1; // TODO: derive from logged-in user's employee id once /me endpoint is added

  constructor(private attendanceService: AttendanceService, private authService: AuthService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.attendanceService.history(this.employeeId).subscribe(res => this.history = res.data);
  }

  checkIn(): void {
    this.attendanceService.checkIn(this.employeeId).subscribe({
      next: () => { this.message = 'Checked in successfully'; this.load(); },
      error: (err) => { this.message = err?.error?.message || 'Check-in failed'; }
    });
  }

  checkOut(): void {
    this.attendanceService.checkOut(this.employeeId).subscribe({
      next: () => { this.message = 'Checked out successfully'; this.load(); },
      error: (err) => { this.message = err?.error?.message || 'Check-out failed'; }
    });
  }
}
