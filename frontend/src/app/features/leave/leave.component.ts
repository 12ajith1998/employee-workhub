import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { LeaveService } from '../../core/services/leave.service';
import { LeaveRequest } from '../../core/models/models';

@Component({
  selector: 'app-leave',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <h2>Leave Requests</h2>
      <button class="btn-primary" (click)="showForm = true">+ Apply Leave</button>
    </div>

    <div class="table-card">
      <table>
        <thead><tr><th>Employee</th><th>Type</th><th>From</th><th>To</th><th>Status</th></tr></thead>
        <tbody>
          <tr *ngFor="let r of requests">
            <td>{{ r.employeeName }}</td>
            <td>{{ r.leaveTypeName }}</td>
            <td>{{ r.startDate }}</td>
            <td>{{ r.endDate }}</td>
            <td><span class="badge">{{ r.status }}</span></td>
          </tr>
          <tr *ngIf="requests.length === 0"><td colspan="5" class="empty">No leave requests yet.</td></tr>
        </tbody>
      </table>
    </div>

    <div class="modal-overlay" *ngIf="showForm" (click)="showForm = false">
      <div class="modal" (click)="$event.stopPropagation()">
        <h3>Apply for Leave</h3>
        <div class="error" *ngIf="error">{{ error }}</div>
        <form (ngSubmit)="submit()">
          <label>Employee ID</label>
          <input type="number" [(ngModel)]="form.employeeId" name="employeeId" required>
          <label>Leave Type ID</label>
          <input type="number" [(ngModel)]="form.leaveTypeId" name="leaveTypeId" required>
          <label>Start Date</label>
          <input type="date" [(ngModel)]="form.startDate" name="startDate" required>
          <label>End Date</label>
          <input type="date" [(ngModel)]="form.endDate" name="endDate" required>
          <label>Reason</label>
          <textarea [(ngModel)]="form.reason" name="reason" rows="3"></textarea>
          <div class="modal-actions">
            <button type="button" class="btn-secondary" (click)="showForm = false">Cancel</button>
            <button type="submit" class="btn-primary">Submit</button>
          </div>
        </form>
      </div>
    </div>
  `,
  styles: [`
    .page-header { display: flex; justify-content: space-between; margin-bottom: 16px; }
    .btn-primary { background: #3b4fa8; color: #fff; border: none; padding: 9px 16px; border-radius: 6px; font-weight: 600; }
    .btn-secondary { background: #fff; border: 1px solid #d1d5db; padding: 9px 14px; border-radius: 6px; }
    .table-card { background: #fff; border-radius: 10px; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
    table { width: 100%; border-collapse: collapse; font-size: 14px; }
    th { text-align: left; padding: 12px 16px; background: #f9fafb; color: #6b7280; border-bottom: 1px solid #e5e7eb; }
    td { padding: 12px 16px; border-bottom: 1px solid #f1f2f4; }
    .badge { background: #fff7e6; color: #9a6700; padding: 3px 10px; border-radius: 10px; font-size: 12px; }
    .empty { text-align: center; color: #9ca3af; padding: 30px; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; }
    .modal { background: #fff; border-radius: 10px; padding: 24px; width: 400px; }
    .modal label { display: block; font-size: 13px; font-weight: 600; margin: 10px 0 4px; }
    .modal input, .modal textarea { width: 100%; padding: 8px 10px; border: 1px solid #d1d5db; border-radius: 6px; font-family: inherit; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; }
    .error { color: #dc2626; font-size: 13px; }
  `]
})
export class LeaveComponent implements OnInit {
  requests: LeaveRequest[] = [];
  showForm = false;
  error = '';
  form: LeaveRequest = { employeeId: 0, leaveTypeId: 0, startDate: '', endDate: '', reason: '' };

  constructor(private leaveService: LeaveService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.leaveService.pending().subscribe(res => this.requests = res.data);
  }

  submit(): void {
    this.error = '';
    this.leaveService.apply(this.form).subscribe({
      next: () => { this.showForm = false; this.load(); },
      error: (err) => { this.error = err?.error?.message || 'Failed to submit leave request'; }
    });
  }
}
