export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface LoginResponse {
  token: string;
  email: string;
  fullName: string;
  role: string;
}

export interface Employee {
  id?: number;
  employeeCode: string;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  password?: string;
  departmentId?: number;
  departmentName?: string;
  roleId?: number;
  roleName?: string;
  managerId?: number;
  designation?: string;
  dateOfJoining?: string;
  status?: string;
}

export interface Department {
  id?: number;
  name: string;
  code?: string;
  parentDepartment?: Department | null;
}

export interface AttendanceRecord {
  id?: number;
  employeeId: number;
  employeeName?: string;
  workDate: string;
  checkIn?: string;
  checkOut?: string;
  status: string;
}

export interface LeaveRequest {
  id?: number;
  employeeId: number;
  employeeName?: string;
  leaveTypeId: number;
  leaveTypeName?: string;
  startDate: string;
  endDate: string;
  reason?: string;
  status?: string;
}

export interface NavItem {
  label: string;
  icon: string;
  route?: string;
  children?: NavItem[];
  expanded?: boolean;
}
