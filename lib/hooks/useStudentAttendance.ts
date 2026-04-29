import { useQuery } from '@tanstack/react-query';
import { client } from '@/lib/api/client';
import type { AttendanceRecord } from '../../types';

export const useStudentAttendance = (studentId: number | null) => {
  return useQuery({
    queryKey: ['attendance', 'student', studentId],
    queryFn: async () => {
      const { data } = await client.get<AttendanceRecord[]>(`/attendance?studentId=${studentId}`);
      return data;
    },
    enabled: !!studentId,
  });
};
