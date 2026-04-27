// lib/hooks/useAttendanceByDate.ts
import { useQuery } from '@tanstack/react-query';
import { client } from '../../lib/api/client';
import type { AttendanceRecord, User } from '../../types';
export const useAttendanceByDate = (date: string) => {
  return useQuery({
    queryKey: ['attendance', 'date', date],
    queryFn: async () => {
      const [attRes, usersRes] = await Promise.all([
        client.get<AttendanceRecord[]>(`/attendance?date=${date}`),
        client.get<User[]>('/users?role=student'),
      ]);
      // Join attendance with student names on the frontend
      return usersRes.data.map((student) => ({
        student,
        record: attRes.data.find((r) => r.studentId === student.id) ?? null,
      }));
    },
    enabled: !!date,
  });
};
