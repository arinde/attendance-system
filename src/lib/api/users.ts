// lib/api/users.ts
import { client } from './client';
import type { User } from '../../types';
export const createStudent = async (
  data: Omit<User, 'id' | 'role' | 'avatarInitials'>,
): Promise<User> => {
  const initials = data.name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
  const payload: Omit<User, 'id'> = {
    ...data,
    role: 'student',
    avatarInitials: initials,
    enrolledDate: new Date().toISOString().split('T')[0],
  };
  const response = await client.post<User>('/users', payload);
  return response.data;
};
export const getStudents = async (): Promise<User[]> => {
  const response = await client.get<User[]>('/users?role=student');
  return response.data;
};
