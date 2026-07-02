import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse, LeaveRequest } from '../models/models';

@Injectable({ providedIn: 'root' })
export class LeaveService {
  private base = `${environment.apiUrl}/leave-requests`;

  constructor(private http: HttpClient) {}

  apply(request: LeaveRequest): Observable<ApiResponse<LeaveRequest>> {
    return this.http.post<ApiResponse<LeaveRequest>>(this.base, request);
  }

  byEmployee(employeeId: number): Observable<ApiResponse<LeaveRequest[]>> {
    return this.http.get<ApiResponse<LeaveRequest[]>>(`${this.base}/employee/${employeeId}`);
  }

  pending(): Observable<ApiResponse<LeaveRequest[]>> {
    return this.http.get<ApiResponse<LeaveRequest[]>>(`${this.base}/pending`);
  }

  decide(id: number, approverId: number, approve: boolean): Observable<ApiResponse<LeaveRequest>> {
    return this.http.put<ApiResponse<LeaveRequest>>(
      `${this.base}/${id}/decide?approverId=${approverId}&approve=${approve}`, {});
  }
}
