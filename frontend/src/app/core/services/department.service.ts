import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, Department } from '../models/models';

@Injectable({ providedIn: 'root' })
export class DepartmentService {
  private base = `${environment.apiUrl}/departments`;

  constructor(private http: HttpClient) {}

  getAll(): Observable<ApiResponse<Department[]>> {
    return this.http.get<ApiResponse<Department[]>>(this.base);
  }

  create(dept: Department): Observable<ApiResponse<Department>> {
    return this.http.post<ApiResponse<Department>>(this.base, dept);
  }

  update(id: number, dept: Department): Observable<ApiResponse<Department>> {
    return this.http.put<ApiResponse<Department>>(`${this.base}/${id}`, dept);
  }

  delete(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`${this.base}/${id}`);
  }
}
