import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { EmployeeService } from '../../core/services/employee.service';
import { DepartmentService } from '../../core/services/department.service';
import { Employee, Department } from '../../core/models/models';

@Component({
  selector: 'app-employee-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './employee-list.component.html',
  styleUrls: ['./employee-list.component.css']
})
export class EmployeeListComponent implements OnInit {
  employees: Employee[] = [];
  departments: Department[] = [];
  searchTerm = '';
  showForm = false;
  loading = false;
  error = '';

  form: Employee = this.emptyForm();

  constructor(private employeeService: EmployeeService, private departmentService: DepartmentService) {}

  ngOnInit(): void {
    this.loadEmployees();
    this.departmentService.getAll().subscribe(res => this.departments = res.data);
  }

  loadEmployees(): void {
    this.loading = true;
    this.employeeService.getAll(this.searchTerm).subscribe({
      next: res => { this.employees = res.data; this.loading = false; },
      error: () => { this.loading = false; }
    });
  }

  openAddForm(): void {
    this.form = this.emptyForm();
    this.showForm = true;
    this.error = '';
  }

  editEmployee(emp: Employee): void {
    this.form = { ...emp };
    this.showForm = true;
    this.error = '';
  }

  save(): void {
    this.error = '';
    const action = this.form.id
      ? this.employeeService.update(this.form.id, this.form)
      : this.employeeService.create(this.form);

    action.subscribe({
      next: () => { this.showForm = false; this.loadEmployees(); },
      error: (err) => { this.error = err?.error?.message || 'Failed to save employee'; }
    });
  }

  remove(emp: Employee): void {
    if (!emp.id) return;
    if (!confirm(`Deactivate ${emp.firstName} ${emp.lastName}?`)) return;
    this.employeeService.delete(emp.id).subscribe(() => this.loadEmployees());
  }

  private emptyForm(): Employee {
    return { employeeCode: '', firstName: '', lastName: '', email: '', status: 'ACTIVE' };
  }
}
