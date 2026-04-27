// types/index.ts
export type Role = 'student' | 'admin';
export type AttendanceStatus = 'present' | 'late' | 'excused' | 'absent';
export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  role: Role;
  cohortId: number | null;
  avatarInitials: string;
  enrolledDate: string | null;
}
export interface Cohort {
  id: number;
  name: string;
  startDate: string;
  endDate: string;
  instructor: string;
  description: string;
}
export interface AttendanceRecord {
  id: number;
  studentId: number;
  cohortId: number;
  date: string; // 'YYYY-MM-DD'
  status: AttendanceStatus;
  checkInTime?: string; // ISO timestamp, present/late only
  note: string;
}
export interface MonthlySummary {
  month: string; // 'Feb 2026'
  total: number;
  present: number;
  late: number;
  excused: number;
  absent: number;
  percentage: number; // (present + late) / total * 100
}
