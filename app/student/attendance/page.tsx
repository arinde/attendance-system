'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { useStudentAttendance } from '@/lib/hooks/useStudentAttendance';
import { buildMonthlySummaries } from '@/lib/utils/attendanceStats';
import { PageHeader } from '@/components/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { User } from '../../../types';

const MONTHS = ['Feb', 'Mar', 'Apr', 'May', 'Jun'];
const MONTH_NUMS: Record<string, string> = {
  Feb: '02',
  Mar: '03',
  Apr: '04',
  May: '05',
  Jun: '06',
};

type DayStatus = 'present' | 'late' | 'excused' | 'absent' | 'noclass' | 'future';

const dayColors: Record<DayStatus, string> = {
  present: 'bg-emerald-500 text-white',
  late: 'bg-amber-400 text-white',
  excused: 'bg-blue-400 text-white',
  absent: 'bg-red-500 text-white',
  noclass: 'bg-gray-100 text-gray-400',
  future: 'bg-gray-50 text-gray-300',
};

export default function StudentAttendancePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [activeMonth, setActiveMonth] = useState('Apr');

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'student') {
      router.replace('/login');
      return;
    }
    setUser(u);
  }, [router]);

  const { data: records = [], isLoading } = useStudentAttendance(user?.id ?? null);
  const summaries = buildMonthlySummaries(records);
  const activeSummary = summaries.find((s) => s.month.startsWith(activeMonth));

  // Build calendar for active month
  const year = 2026;
  const monthNum = parseInt(MONTH_NUMS[activeMonth]);
  const daysInMonth = new Date(year, monthNum, 0).getDate();
  const firstDOW = new Date(year, monthNum - 1, 1).getDay(); // 0=Sun
  const offset = firstDOW === 0 ? 6 : firstDOW - 1; // make Mon=0

  const monthRecords = records.filter((r) =>
    r.date.startsWith(`${year}-${MONTH_NUMS[activeMonth]}`),
  );
  const today = new Date();

  const cells: { day: number | null; status: DayStatus }[] = [];
  for (let i = 0; i < offset; i++) cells.push({ day: null, status: 'noclass' });
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${year}-${MONTH_NUMS[activeMonth]}-${String(d).padStart(2, '0')}`;
    const rec = monthRecords.find((r) => r.date === dateStr);
    const cellDate = new Date(year, monthNum - 1, d);
    let status: DayStatus = 'noclass';
    if (cellDate > today) status = 'future';
    else if (rec) status = rec.status as DayStatus;
    else if (cellDate.getDay() !== 0 && cellDate.getDay() !== 6) status = 'absent';
    cells.push({ day: d, status });
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Header with student info */}
      <div className="flex items-start gap-4">
        <div className="flex-1">
          <PageHeader title="Monthly Summary" />
          {user && (
            <div className="flex items-center gap-3 -mt-4">
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-semibold text-indigo-700">
                {user.avatarInitials}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{user.name}</p>
                <p className="text-xs text-muted-foreground">
                  Cohort 3 · ID: STU-{user.id.toString().padStart(4, '0')}
                </p>
              </div>
            </div>
          )}
        </div>
        {/* Month tabs */}
        <div className="flex gap-1 bg-gray-100 rounded-lg p-1">
          {MONTHS.map((m) => (
            <button
              key={m}
              onClick={() => setActiveMonth(m)}
              className={cn(
                'px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
                activeMonth === m
                  ? 'bg-indigo-600 text-white'
                  : 'text-muted-foreground hover:text-gray-700',
              )}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <>
          {/* Performance bar */}
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-xs text-muted-foreground uppercase tracking-wide">
                    Monthly Performance
                  </p>
                  <p className="text-lg font-bold text-gray-900">
                    {activeMonth} {year}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-3xl font-bold text-indigo-600">
                    {activeSummary?.percentage ?? 0}%
                  </p>
                  <p className="text-xs text-muted-foreground">Average Attendance</p>
                </div>
              </div>
              <div className="relative h-3 bg-gray-100 rounded-full overflow-hidden">
                <div
                  className="h-full bg-indigo-600 rounded-full transition-all"
                  style={{ width: `${activeSummary?.percentage ?? 0}%` }}
                />
              </div>
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>0%</span>
                <span className="text-indigo-600">Current: {activeSummary?.percentage ?? 0}%</span>
                <span>Target: 75%</span>
                <span>Distinction: 90%</span>
                <span>100%</span>
              </div>
            </CardContent>
          </Card>

          {/* Summary cards + calendar */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Summary cards */}
            <div className="lg:col-span-2 grid grid-cols-2 gap-3">
              {[
                {
                  label: 'PRESENT',
                  value: activeSummary?.present ?? 0,
                  sub: 'Days',
                  color: 'border-l-emerald-500 text-emerald-600',
                },
                {
                  label: 'LATE',
                  value: activeSummary?.late ?? 0,
                  sub: 'Sessions',
                  color: 'border-l-amber-500 text-amber-600',
                },
                {
                  label: 'EXCUSED',
                  value: activeSummary?.excused ?? 0,
                  sub: 'Medical',
                  color: 'border-l-blue-500 text-blue-600',
                },
                {
                  label: 'ABSENT',
                  value: activeSummary?.absent ?? 0,
                  sub: 'Unexcused',
                  color: 'border-l-red-500 text-red-600',
                },
              ].map(({ label, value, sub, color }) => (
                <Card key={label} className={cn('border-l-4', color.split(' ')[0])}>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground font-medium">{label}</p>
                    <p className={cn('text-3xl font-bold', color.split(' ')[1])}>
                      {String(value).padStart(2, '0')}
                    </p>
                    <p className="text-xs text-muted-foreground">{sub}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Calendar */}
            <Card className="lg:col-span-3">
              <CardContent className="p-5">
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm font-semibold">Daily Breakdown</p>
                  <div className="flex gap-3 text-xs text-muted-foreground">
                    {(['present', 'late', 'excused', 'absent'] as DayStatus[]).map((s) => (
                      <span key={s} className="flex items-center gap-1">
                        <span className={cn('w-2.5 h-2.5 rounded-sm', dayColors[s])} />
                        {s.charAt(0).toUpperCase() + s.slice(1)}
                      </span>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-5 gap-1 text-center text-xs text-muted-foreground mb-2">
                  {['MON', 'TUE', 'WED', 'THU', 'FRI'].map((d) => (
                    <span key={d}>{d}</span>
                  ))}
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {cells
                    .filter((_, i) => {
                      // only show weekdays (Mon–Fri cols)
                      return true;
                    })
                    .map((cell, i) => (
                      <div
                        key={i}
                        className={cn(
                          'aspect-square flex items-center justify-center rounded-md text-sm font-medium',
                          cell.day ? dayColors[cell.status] : 'bg-transparent',
                        )}
                      >
                        {cell.day ?? ''}
                      </div>
                    ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </>
      )}
    </div>
  );
}
