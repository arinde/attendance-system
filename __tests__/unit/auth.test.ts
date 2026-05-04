// __tests__/unit/auth.test.ts
import { describe, it, expect } from '@jest/globals';

import { getUser, setUser, clearUser, requireRole } from '@/lib/auth';
import type { User } from '@/types';

const mockStudent: User = {
  id: 1,
  name: 'Victor Arinde',
  email: 'victor@test.com',
  role: 'student',
  password: 'password123',
  cohortId: 1,
  avatarInitials: 'VA',
  enrolledDate: '2023-01-01',
};

const mockAdmin: User = {
  password: 'password123',
  cohortId: 1,
  avatarInitials: 'AU',
  enrolledDate: '2023-01-01',
  id: 2,
  name: 'Admin User',
  email: 'admin@test.com',
  role: 'admin',
};

describe('auth utilities', () => {
  // jest-environment-jsdom provides localStorage, but we reset it before each test
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
  });

  // ─── getUser ────────────────────────────────────────────────────────────────

  describe('getUser', () => {
    it('returns null when localStorage is empty', () => {
      expect(getUser()).toBeNull();
    });

    it('returns the parsed user when one exists in localStorage', () => {
      localStorage.setItem('academy_user', JSON.stringify(mockStudent));
      expect(getUser()).toEqual(mockStudent);
    });

    it('returns null when window is undefined (SSR)', () => {
      const windowSpy = jest
        .spyOn(global, 'window', 'get')
        .mockReturnValue(undefined as unknown as Window & typeof globalThis);

      expect(getUser()).toBeNull();
      windowSpy.mockRestore();
    });
  });

  // ─── setUser ────────────────────────────────────────────────────────────────

  describe('setUser', () => {
    it('serialises and stores the user in localStorage', () => {
      setUser(mockStudent);
      const stored = localStorage.getItem('academy_user');
      expect(stored).toBe(JSON.stringify(mockStudent));
    });

    it('overwrites an existing user in localStorage', () => {
      setUser(mockStudent);
      setUser(mockAdmin);
      const stored = localStorage.getItem('academy_user');
      expect(stored).toBe(JSON.stringify(mockAdmin));
    });

    it('round-trips correctly — setUser then getUser returns the same object', () => {
      setUser(mockStudent);
      expect(getUser()).toEqual(mockStudent);
    });
  });

  // ─── clearUser ──────────────────────────────────────────────────────────────

  describe('clearUser', () => {
    it('removes the user from localStorage', () => {
      setUser(mockStudent);
      clearUser();
      expect(localStorage.getItem('academy_user')).toBeNull();
    });

    it('does not throw when localStorage is already empty', () => {
      expect(() => clearUser()).not.toThrow();
    });

    it('getUser returns null after clearUser', () => {
      setUser(mockStudent);
      clearUser();
      expect(getUser()).toBeNull();
    });
  });

  // ─── requireRole ────────────────────────────────────────────────────────────

  describe('requireRole', () => {
    it('returns the user when the role matches — student', () => {
      setUser(mockStudent);
      expect(requireRole('student')).toEqual(mockStudent);
    });

    it('returns the user when the role matches — admin', () => {
      setUser(mockAdmin);
      expect(requireRole('admin')).toEqual(mockAdmin);
    });

    it('returns null when the role does not match', () => {
      setUser(mockStudent);
      expect(requireRole('admin')).toBeNull();
    });

    it('returns null when no user is stored', () => {
      expect(requireRole('student')).toBeNull();
      expect(requireRole('admin')).toBeNull();
    });

    it('returns null after the user has been cleared', () => {
      setUser(mockAdmin);
      clearUser();
      expect(requireRole('admin')).toBeNull();
    });
  });
});
