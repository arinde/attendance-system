// lib/api/attendance.ts
import { client } from './client';
import type { AttendanceRecord } from '../../types';
export const getTodayRecord = async (studentId: number): Promise<AttendanceRecord | null> => {
  const today = new Date().toISOString().split('T')[0];
  const { data } = await client.get<AttendanceRecord[]>(
    `/attendance?studentId=${studentId}&date=${today}`,
  );
  return data[0] ?? null;
};
export const checkIn = async (studentId: number, cohortId: number): Promise<AttendanceRecord> => {
  const now = new Date();
  const date = now.toISOString().split('T')[0];
  const hour = now.getHours();
  const status = hour >= 9 && now.getMinutes() <= 15 ? 'present' : 'late';
  const payload: Omit<AttendanceRecord, 'id'> = {
    studentId,
    cohortId,
    date,
    status,
    checkInTime: now.toISOString(),
    note: '',
  };
  const { data } = await client.post<AttendanceRecord>('/attendance', payload);
  return data;
};
