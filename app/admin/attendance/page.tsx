'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { getUser } from '@/lib/auth';
import { useAttendanceByDate } from '../../../lib/hooks/useAttendanceBydate';
import { client } from '@/lib/api/client';
import { StatusBadge } from '@/components/StatusBadge';
import { AvatarInitials } from '@/components/AvatarInitials';
import { PageHeader } from '@/components/PageHeader';
import { StatCard } from '@/components/StatCard';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { CheckCircle2, Clock, Info, XCircle } from 'lucide-react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { AttendanceRecord } from '../../../types';

function formatDate(d: Date) {
  return d.toISOString().split('T')[0];
}
function shiftDate(d: Date, days: number) {
  const n = new Date(d);
  n.setDate(n.getDate() + days);
  return n;
}

export default function AdminAttendancePage() {
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState(new Date());
  const dateStr = formatDate(currentDate);
  const qc = useQueryClient();

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'admin') {
      router.replace('/login');
      return;
    }
  }, [router]);

  const { data: rows = [], isLoading } = useAttendanceByDate(dateStr);

  const present = rows.filter((r) => r.record?.status === 'present').length;
  const late = rows.filter((r) => r.record?.status === 'late').length;
  const excused = rows.filter((r) => r.record?.status === 'excused').length;
  const absent = rows.filter((r) => !r.record || r.record.status === 'absent').length;

  const markExcused = useMutation({
    mutationFn: async (recordId: number) => {
      await client.patch<AttendanceRecord>(`/attendance/${recordId}`, { status: 'excused' });
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ['attendance', 'date', dateStr] }),
  });

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <PageHeader
        title="Attendance by Date"
        subtitle="Review student daily presence and manage logs."
        action={
          <div className="flex items-center gap-2 border rounded-lg px-3 py-2 bg-white">
            <button
              onClick={() => setCurrentDate((d) => shiftDate(d, -1))}
              className="text-gray-400 hover:text-gray-700"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-sm font-medium text-gray-800 min-w-36 text-center">
              📅{' '}
              {currentDate.toLocaleDateString('en-GB', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </span>
            <button
              onClick={() => setCurrentDate((d) => shiftDate(d, 1))}
              className="text-gray-400 hover:text-gray-700"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label="Present"
          value={present}
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          iconBg="bg-emerald-50"
          badge={present > 0 ? '+12%' : undefined}
        />
        <StatCard
          label="Late"
          value={late}
          icon={<Clock className="w-4 h-4 text-amber-600" />}
          iconBg="bg-amber-50"
        />
        <StatCard
          label="Excused"
          value={excused}
          icon={<Info className="w-4 h-4 text-blue-600" />}
          iconBg="bg-blue-50"
          badge="Medical Leave"
          badgeColor="text-blue-600"
        />
        <StatCard
          label="Absent"
          value={absent}
          icon={<XCircle className="w-4 h-4 text-red-500" />}
          iconBg="bg-red-50"
          badge={absent === 0 ? 'Perfect streak' : undefined}
          badgeColor="text-emerald-600"
        />
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="grid grid-cols-6 px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide border-b bg-gray-50">
            <span>#</span>
            <span className="col-span-2">Student</span>
            <span>Status</span>
            <span>Check-in Time</span>
            <span>Actions</span>
          </div>
          {isLoading
            ? Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-14 mx-4 my-2" />
              ))
            : rows.map(({ student, record }, idx) => (
                <div
                  key={student.id}
                  className="grid grid-cols-6 items-center px-4 py-3.5 border-b last:border-0 hover:bg-gray-50 transition-colors text-sm"
                >
                  <span className="text-muted-foreground text-xs">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <div className="col-span-2 flex items-center gap-3">
                    <AvatarInitials initials={student.avatarInitials} size="sm" />
                    <div>
                      <p className="font-medium text-gray-800">{student.name}</p>
                      <p className="text-xs text-muted-foreground">Cohort 3</p>
                    </div>
                  </div>
                  <span>
                    <StatusBadge status={record?.status ?? 'absent'} />
                  </span>
                  <span className="text-muted-foreground">
                    {record?.checkInTime
                      ? new Date(record.checkInTime).toLocaleTimeString('en-GB', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })
                      : '—'}
                  </span>
                  <div className="flex items-center gap-2">
                    {record?.status === 'late' && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs h-7"
                        onClick={() => record && markExcused.mutate(record.id)}
                        disabled={markExcused.isPending}
                      >
                        Mark Excused
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="link"
                      className="text-indigo-600 p-0 h-auto text-xs"
                      onClick={() => router.push(`/admin/students/${student.id}`)}
                    >
                      Edit
                    </Button>
                  </div>
                </div>
              ))}
        </CardContent>
      </Card>
    </div>
  );
}
