'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { useStudents } from '@/lib/hooks/useStudents';
import { useStudentAttendance } from '@/lib/hooks/useStudentAttendance';
import { PageHeader } from '@/components/PageHeader';
import { StatusBadge } from '@/components/StatusBadge';
import { AvatarInitials } from '@/components/AvatarInitials';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function AdminHistoryPage() {
  const router = useRouter();
  const [selectedStudentId, setSelectedStudentId] = useState<number | null>(null);

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'admin') {
      router.replace('/login');
      return;
    }
  }, [router]);

  const { data: students = [], isLoading: studentsLoading } = useStudents();
  const { data: records = [], isLoading: recordsLoading } = useStudentAttendance(selectedStudentId);

  const selectedStudent = students.find((s) => s.id === selectedStudentId);
  const sorted = [...records].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <PageHeader
        title="Attendance History"
        subtitle="View any student's full attendance record."
      />

      {/* Student picker */}
      <Card>
        <CardContent className="p-4">
          <p className="text-sm font-medium text-gray-700 mb-3">Select a student</p>
          {studentsLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : (
            <select
              className="w-full border rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
              value={selectedStudentId ?? ''}
              onChange={(e) =>
                setSelectedStudentId(e.target.value ? parseInt(e.target.value) : null)
              }
            >
              <option value="">— Choose a student —</option>
              {students.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          )}
        </CardContent>
      </Card>

      {/* Records */}
      {selectedStudentId && (
        <Card>
          <CardContent className="p-0">
            {/* Student header */}
            {selectedStudent && (
              <div className="flex items-center gap-3 px-4 py-4 border-b">
                <AvatarInitials initials={selectedStudent.avatarInitials} />
                <div>
                  <p className="text-sm font-semibold text-gray-900">{selectedStudent.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {selectedStudent.email} · Cohort 3
                  </p>
                </div>
                <button
                  onClick={() => router.push(`/admin/students/${selectedStudentId}`)}
                  className="ml-auto text-xs text-indigo-600 hover:underline"
                >
                  View Monthly Summary →
                </button>
              </div>
            )}

            {/* Table header */}
            <div className="grid grid-cols-5 px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide border-b bg-gray-50">
              <span>Date</span>
              <span>Day</span>
              <span>Status</span>
              <span>Check-in Time</span>
              <span>Note</span>
            </div>

            {recordsLoading ? (
              <div className="p-4 space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full" />
                ))}
              </div>
            ) : sorted.length === 0 ? (
              <p className="text-center text-sm text-muted-foreground py-12">No records found.</p>
            ) : (
              sorted.map((rec) => {
                const d = new Date(rec.date);
                return (
                  <div
                    key={rec.id}
                    className="grid grid-cols-5 px-4 py-3.5 text-sm border-b last:border-0 hover:bg-gray-50 transition-colors"
                  >
                    <span className="text-gray-800 font-medium">
                      {d.toLocaleDateString('en-GB', {
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                    <span className="text-muted-foreground">
                      {d.toLocaleDateString('en-GB', { weekday: 'long' })}
                    </span>
                    <span>
                      <StatusBadge status={rec.status} />
                    </span>
                    <span className="text-muted-foreground">
                      {rec.checkInTime
                        ? new Date(rec.checkInTime).toLocaleTimeString('en-GB', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '—'}
                    </span>
                    <span
                      className={rec.note ? 'text-amber-600 font-medium' : 'text-muted-foreground'}
                    >
                      {rec.note || '—'}
                    </span>
                  </div>
                );
              })
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
