// mocks/handlers.ts
import { http, HttpResponse } from 'msw';
import type { AttendanceRecord, User } from '../types';
const mockStudents: User[] = [
  {
    id: 2,
    name: 'Ada Okafor',
    email: 'ada@academy.com',
    password: 'Student123!',
    role: 'student',
    cohortId: 1,
    avatarInitials: 'AO',
    enrolledDate: '2026-02-03',
  },
];
const mockAttendance: AttendanceRecord[] = [
  {
    id: 1,
    studentId: 2,
    cohortId: 1,
    date: '2026-04-27',
    status: 'present',
    checkInTime: '2026-04-27T09:04:00',
    note: '',
  },
];
export const handlers = [
  http.get('http://localhost:3001/users', () => HttpResponse.json(mockStudents)),
  http.get('http://localhost:3001/attendance', ({ request }) => {
    const url = new URL(request.url);
    const studentId = url.searchParams.get('studentId');
    const date = url.searchParams.get('date');
    let results = mockAttendance;
    if (studentId) results = results.filter((r) => r.studentId === +studentId);
    if (date) results = results.filter((r) => r.date === date);
    return HttpResponse.json(results);
  }),
  http.post('http://localhost:3001/attendance', async ({ request }) => {
    const body = (await request.json()) as Omit<AttendanceRecord, 'id'>;
    const newRecord = { id: 999, ...body };
    return HttpResponse.json(newRecord, { status: 201 });
  }),
];
