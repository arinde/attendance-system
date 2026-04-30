'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { BarChart2, CheckCircle2, Clock, XCircle, ScanQrCode, CalendarCheck } from 'lucide-react';
import { getUser } from '@/lib/auth';
import { useStudentAttendance } from '@/lib/hooks/useStudentAttendance';
import { buildMonthlySummaries } from '@/lib/utils/attendanceStats';
import { StatCard } from '@/components/StatCard';
import { StatusBadge } from '@/components/StatusBadge';
import { AvatarInitials } from '@/components/AvatarInitials';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { User } from '../../../types';

export default function StudentDashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'student') {
      router.replace('/login');
      return;
    }
    setUser(u);
  }, [router]);

  const { data: records = [], isLoading } = useStudentAttendance(user?.id ?? null);

  const present = records.filter((r) => r.status === 'present').length;
  const late = records.filter((r) => r.status === 'late').length;
  const absent = records.filter((r) => r.status === 'absent').length;
  const total = records.length;
  const overallPct = total > 0 ? Math.round(((present + late) / total) * 100) : 0;

  const recentRecords = [...records].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5);

  const monthlySummaries = buildMonthlySummaries(records);
  const currentMonthLabel = new Date().toLocaleDateString('en-GB', {
    month: 'short',
    year: 'numeric',
  });
  const currentMonthSummary = monthlySummaries.find((s) => s.month === currentMonthLabel);
  const currentMonthPct = currentMonthSummary?.percentage ?? 0;

  if (!user) return null;

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Good morning, {user.name.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">Frontend Engineering · Cohort 3</p>
        </div>
        <Button
          onClick={() => router.push('/student/check-in')}
          className="bg-indigo-600 hover:bg-indigo-700 gap-2"
        >
          <ScanQrCode className="w-4 h-4" />
          Scan Check In
        </Button>
      </div>

      {/* Stat cards */}
      {isLoading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard
            label="Overall Attendance"
            value={`${overallPct}%`}
            icon={<BarChart2 className="w-4 h-4 text-indigo-600" />}
            iconBg="bg-indigo-50"
            badge="+2.4%"
          />
          <StatCard
            label="Days Present"
            value={present}
            icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
            iconBg="bg-emerald-50"
          />
          <StatCard
            label="Late Arrivals"
            value={late}
            icon={<Clock className="w-4 h-4 text-amber-600" />}
            iconBg="bg-amber-50"
          />
          <StatCard
            label="Absent Days"
            value={absent}
            icon={<XCircle className="w-4 h-4 text-red-500" />}
            iconBg="bg-red-50"
          />
        </div>
      )}

      {/* Monthly summary + Recent activity */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Monthly chart */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-base font-semibold">Monthly Attendance</CardTitle>
            <p className="text-xs text-muted-foreground">
              Performance tracking for the last 3 months
            </p>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <Skeleton className="h-40 w-full" />
            ) : monthlySummaries.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-10">No data yet</p>
            ) : (
              <div className="flex items-end gap-4 h-40">
                {monthlySummaries.slice(-3).map((s) => (
                  <div key={s.month} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-xs font-medium text-gray-700">{s.percentage}%</span>
                    <div
                      className="w-full rounded-t-md"
                      style={{
                        height: `${(s.percentage / 100) * 120}px`,
                        backgroundColor:
                          s.percentage >= 80
                            ? '#4f46e5'
                            : s.percentage >= 60
                              ? '#d97706'
                              : '#dc2626',
                      }}
                    />
                    <span className="text-xs text-muted-foreground">{s.month.split(' ')[0]}</span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent activity */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <div>
              <CardTitle className="text-base font-semibold">Recent Activity</CardTitle>
              <p className="text-xs text-muted-foreground">Your last 5 check-ins</p>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {isLoading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full" />
                ))
              : recentRecords.map((rec) => {
                  const d = new Date(rec.date);
                  const dayLabel = d.toLocaleDateString('en-GB', {
                    weekday: 'long',
                    month: 'short',
                    day: 'numeric',
                  });
                  const time = rec.checkInTime
                    ? new Date(rec.checkInTime).toLocaleTimeString('en-GB', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : 'No Record';
                  return (
                    <div key={rec.id} className="flex items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">{dayLabel}</p>
                        <p className="text-xs text-muted-foreground">In: {time}</p>
                      </div>
                      <StatusBadge status={rec.status} />
                    </div>
                  );
                })}
            <Button
              variant="outline"
              size="sm"
              className="w-full mt-2"
              onClick={() => router.push('/student/history')}
            >
              View All Records
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* sumary + reminders */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <Card className="bg-blue-600 my-auto rounded-2xl border-0 shadow-sm">
          <CardContent>
            <CardTitle className="text-white ">Cohort Milestones</CardTitle>
            <span className="text-sm text-gray-300">
              You have completed {currentMonthPct}% of your current modules attendance requirement
            </span>
            <div className="mt-3 w-full rounded-full bg-white/20 h-3 overflow-hidden">
              <div
                className="h-2 rounded-full bg-white transition-all duration-300"
                style={{ width: `${currentMonthPct}%` }}
              />
            </div>
          </CardContent>
        </Card>
        {/* Reminder */}
        <Card className="rounded-2xl border-0 shadow-sm my-auto">
          <CardContent className="flex items-start gap-4 p-5">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100">
              <CalendarCheck className="h-5 w-5 text-amber-600" />
            </span>
            <div>
              <p className="mb-0.5 text-[10px] font-bold uppercase tracking-widest text-amber-600">
                Reminder
              </p>
              <p className="font-semibold text-gray-800">Module 4 Review</p>
              <p className="text-xs text-gray-400">Tomorrow · 10:00 AM</p>
            </div>
          </CardContent>
        </Card>

        {/* Feedback */}
        <Card className="rounded-2xl border-0 shadow-sm my-auto">
          <CardContent className="flex items-start gap-4 p-3">
            <AvatarInitials initials="SJ" className="h-10 w-10 shrink-0" />
            <div>
              <p className="mb-1 text-[10px] font-bold uppercase tracking-widest text-[#6366F1]">
                Feedback
              </p>
              <p className="text-xs italic text-gray-700">
                "Great consistency this week, Ada! Keep it up."
              </p>
              <p className="mt-1 text-[11px] text-gray-400">— Prof. Sarah Jenkins</p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
