'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { ArrowLeft, FileText } from 'lucide-react';
import { getUser } from '@/lib/auth';
import { useStudentAttendance } from '@/lib/hooks/useStudentAttendance';
import { useStudents } from '@/lib/hooks/useStudents';
import { buildMonthlySummaries } from '@/lib/utils/attendanceStats';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import type { User } from '../../../../types';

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
  noclass: 'bg-gray-100 text-gray-300',
  future: 'bg-gray-50 text-gray-200',
};

export default function AdminStudentDetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const studentId = parseInt(id);
  const [activeMonth, setActiveMonth] = useState('Apr');
  const [student, setStudent] = useState<User | null>(null);

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'admin') {
      router.replace('/login');
      return;
    }
  }, [router]);

  const { data: students = [] } = useStudents();
  useEffect(() => {
    const s = students.find((s) => s.id === studentId);
    if (s) setStudent(s);
  }, [students, studentId]);

  const { data: records = [], isLoading } = useStudentAttendance(studentId);
  const summaries = buildMonthlySummaries(records);
  const activeSummary = summaries.find((s) => s.month.startsWith(activeMonth));

  // Build calendar
  const year = 2026;
  const monthNum = parseInt(MONTH_NUMS[activeMonth]);
  const daysInMonth = new Date(year, monthNum, 0).getDate();
  const firstDOW = new Date(year, monthNum - 1, 1).getDay();
  const offset = firstDOW === 0 ? 6 : firstDOW - 1;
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

  // Quarterly trend (last 3 months)
  const trendMonths = summaries.slice(-3);

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Back */}
      <button
        onClick={() => router.push('/admin/students')}
        className="flex items-center gap-1.5 text-sm text-muted-foreground hover:text-gray-700"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Cohort 3 List
      </button>

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Monthly Summary</h1>
          {student && (
            <div className="flex items-center gap-3 mt-2">
              <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-sm font-semibold text-indigo-700">
                {student.avatarInitials}
              </div>
              <div>
                <p className="text-sm font-semibold text-gray-900">{student.name}</p>
                <p className="text-xs text-muted-foreground">
                  Cohort 3 · ID: STU-{String(studentId).padStart(4, '0')}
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

          {/* Summary cards + Calendar */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-2 grid grid-cols-2 gap-3">
              {[
                {
                  label: 'PRESENT',
                  value: activeSummary?.present ?? 0,
                  sub: 'Days',
                  border: 'border-l-emerald-500',
                  text: 'text-emerald-600',
                },
                {
                  label: 'LATE',
                  value: activeSummary?.late ?? 0,
                  sub: 'Sessions',
                  border: 'border-l-amber-500',
                  text: 'text-amber-600',
                },
                {
                  label: 'EXCUSED',
                  value: activeSummary?.excused ?? 0,
                  sub: 'Medical',
                  border: 'border-l-blue-500',
                  text: 'text-blue-600',
                },
                {
                  label: 'ABSENT',
                  value: activeSummary?.absent ?? 0,
                  sub: 'Unexcused',
                  border: 'border-l-red-500',
                  text: 'text-red-600',
                },
              ].map(({ label, value, sub, border, text }) => (
                <Card key={label} className={cn('border-l-4', border)}>
                  <CardContent className="p-4">
                    <p className="text-xs text-muted-foreground font-medium">{label}</p>
                    <p className={cn('text-3xl font-bold', text)}>
                      {String(value).padStart(2, '0')}
                    </p>
                    <p className="text-xs text-muted-foreground">{sub}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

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
                  {cells.map((cell, i) => (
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

          {/* Quarterly trend */}
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <p className="text-sm font-semibold">Quarterly Attendance Trend</p>
                  <p className="text-xs text-muted-foreground">
                    Analysis of performance relative to academy standards
                  </p>
                </div>
                <div className="flex items-center gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <span className="w-6 h-0.5 bg-indigo-600 inline-block" />
                    Performance
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="w-6 h-0.5 bg-gray-300 border-dashed border-t inline-block" />
                    Target (75%)
                  </span>
                </div>
              </div>
              {trendMonths.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-8">No trend data yet.</p>
              ) : (
                <div className="flex items-end gap-4 h-36">
                  {trendMonths.map((s) => (
                    <div key={s.month} className="flex-1 flex flex-col items-center gap-1">
                      <div
                        className={cn(
                          'w-full rounded-t-lg',
                          s.percentage >= 75 ? 'bg-indigo-500' : 'bg-indigo-200',
                        )}
                        style={{ height: `${(s.percentage / 100) * 120}px` }}
                      />
                      <p className="text-xs text-muted-foreground">{s.month.split(' ')[0]}</p>
                      <p className="text-xs font-semibold text-gray-700">{s.percentage}%</p>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex items-center justify-between mt-4 pt-4 border-t">
                <p className="text-xs text-muted-foreground italic">
                  "{student?.name?.split(' ')[0]} has shown a positive trend in attendance since the
                  start of the cohort."
                </p>
                <Button size="sm" variant="outline" className="gap-1.5 text-xs">
                  <FileText className="w-3.5 h-3.5" />
                  Generate PDF Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
