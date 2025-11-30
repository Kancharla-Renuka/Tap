export type UserRole = 'employee' | 'manager';

export type AttendanceStatus = 'present' | 'absent' | 'late' | 'half-day';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  employeeId: string;
  department: string;
  avatar?: string;
  createdAt: Date;
}

export interface AttendanceRecord {
  id: string;
  userId: string;
  date: string;
  checkInTime: string | null;
  checkOutTime: string | null;
  status: AttendanceStatus;
  totalHours: number | null;
  createdAt: Date;
}

export interface DashboardStats {
  totalPresent: number;
  totalAbsent: number;
  totalLate: number;
  totalHalfDay: number;
  totalHoursThisMonth: number;
}

export interface ManagerDashboardStats extends DashboardStats {
  totalEmployees: number;
  presentToday: number;
  absentToday: number;
  lateToday: number;
}
