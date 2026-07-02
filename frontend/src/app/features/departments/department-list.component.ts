import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DepartmentService } from '../../core/services/department.service';
import { Department } from '../../core/models/models';

@Component({
  selector: 'app-department-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="page-header">
      <h2>Departments</h2>
      <button class="btn-primary" (click)="showForm = true; form = { name: '', code: '' }">+ Add Department</button>
    </div>

    <div class="table-card">
      <table>
        <thead><tr><th>Name</th><th>Code</th><th></th></tr></thead>
        <tbody>
          <tr *ngFor="let d of departments">
            <td>{{ d.name }}</td>
            <td>{{ d.code }}</td>
            <td class="row-actions">
              <button (click)="edit(d)">Edit</button>
              <button class="danger" (click)="remove(d)">Delete</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="modal-overlay" *ngIf="showForm" (click)="showForm = false">
      <div class="modal" (click)="$event.stopPropagation()">
        <h3>{{ form.id ? 'Edit' : 'Add' }} Department</h3>
        <form (ngSubmit)="save()">
          <label>Name</label>
          <input [(ngModel)]="form.name" name="name" required>
          <label>Code</label>
          <input [(ngModel)]="form.code" name="code">
          <div class="modal-actions">
            <button type="button" class="btn-secondary" (click)="showForm = false">Cancel</button>
            <button type="submit" class="btn-primary">Save</button>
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
    .row-actions button { border: none; background: none; color: #3b4fa8; cursor: pointer; margin-right: 10px; }
    .row-actions button.danger { color: #dc2626; }
    .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.4); display: flex; align-items: center; justify-content: center; }
    .modal { background: #fff; border-radius: 10px; padding: 24px; width: 400px; }
    .modal label { display: block; font-size: 13px; font-weight: 600; margin: 10px 0 4px; }
    .modal input { width: 100%; padding: 8px 10px; border: 1px solid #d1d5db; border-radius: 6px; }
    .modal-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; }
  `]
})
export class DepartmentListComponent implements OnInit {
  departments: Department[] = [];
  showForm = false;
  form: Department = { name: '', code: '' };

  constructor(private departmentService: DepartmentService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.departmentService.getAll().subscribe(res => this.departments = res.data);
  }

  edit(d: Department): void {
    this.form = { ...d };
    this.showForm = true;
  }

  save(): void {
    const action = this.form.id
      ? this.departmentService.update(this.form.id, this.form)
      : this.departmentService.create(this.form);
    action.subscribe(() => { this.showForm = false; this.load(); });
  }

  remove(d: Department): void {
    if (!d.id) return;
    if (!confirm(`Delete department ${d.name}?`)) return;
    this.departmentService.delete(d.id).subscribe(() => this.load());
  }
}
