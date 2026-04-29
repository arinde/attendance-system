'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Users, CheckCircle2, Clock, XCircle, AlertTriangle } from 'lucide-react';
import { getUser } from '@/lib/auth';
import { useAttendanceByDate } from '../../../lib/hooks/useAttendanceBydate';
import { useStudents } from '@/lib/hooks/useStudents';
import { StatusBadge } from '@/components/StatusBadge';
import { StatCard } from '@/components/StatCard';
import { AvatarInitials } from '@/components/AvatarInitials';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import type { User } from '../../../types';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const today = new Date().toISOString().split('T')[0];

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'admin') {
      router.replace('/login');
      return;
    }
    setAdminUser(u);
  }, [router]);

  const { data: todayAttendance = [], isLoading } = useAttendanceByDate(today);
  const { data: students = [] } = useStudents();

  const present = todayAttendance.filter((a) => a.record?.status === 'present').length;
  const late = todayAttendance.filter((a) => a.record?.status === 'late').length;
  const absent = todayAttendance.filter((a) => !a.record || a.record.status === 'absent').length;
  const total = students.length;

  // Students at risk: absent > 3 or attendance < 70% (based on today snapshot — real impl needs full records)
  const atRisk = todayAttendance
    .filter((a) => !a.record || a.record.status === 'absent')
    .slice(0, 3);

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-sm text-muted-foreground flex items-center gap-1.5 mt-0.5">
            🎓 Frontend Engineering · Cohort 3 · 2026
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm text-muted-foreground border rounded-lg px-3 py-1.5">
          📅{' '}
          {new Date().toLocaleDateString('en-GB', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
            year: 'numeric',
          })}
        </div>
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
            label="Total Students"
            value={total}
            icon={<Users className="w-4 h-4 text-indigo-600" />}
            iconBg="bg-indigo-50"
          />
          <StatCard
            label="Present Today"
            value={present}
            icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
            iconBg="bg-emerald-50"
            badge={`${total > 0 ? Math.round((present / total) * 100) : 0}%`}
          />
          <StatCard
            label="Late Today"
            value={late}
            icon={<Clock className="w-4 h-4 text-amber-600" />}
            iconBg="bg-amber-50"
            badge={`${total > 0 ? Math.round((late / total) * 100) : 0}%`}
            badgeColor="text-amber-600"
          />
          <StatCard
            label="Absent Today"
            value={absent}
            icon={<XCircle className="w-4 h-4 text-red-500" />}
            iconBg="bg-red-50"
            badge={`${total > 0 ? Math.round((absent / total) * 100) : 0}%`}
            badgeColor="text-red-500"
          />
        </div>
      )}

      {/* Today's attendance table + Cohort overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Table */}
        <Card className="lg:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between pb-3">
            <CardTitle className="text-base font-semibold">Today's Attendance</CardTitle>
            <Button
              variant="link"
              size="sm"
              className="text-indigo-600 p-0 h-auto"
              onClick={() => router.push('/admin/attendance')}
            >
              View All Records
            </Button>
          </CardHeader>
          <CardContent className="p-0">
            <div className="grid grid-cols-4 px-4 py-2.5 text-xs font-semibold text-muted-foreground uppercase tracking-wide border-b bg-gray-50">
              <span>Student Name</span>
              <span>Check-in Time</span>
              <span>Status</span>
              <span>Actions</span>
            </div>
            {isLoading
              ? Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 mx-4 my-2" />
                ))
              : todayAttendance.map(({ student, record }) => (
                  <div
                    key={student.id}
                    className="grid grid-cols-4 items-center px-4 py-3 border-b last:border-0 hover:bg-gray-50 text-sm transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <AvatarInitials initials={student.avatarInitials} size="sm" />
                      <span className="font-medium text-gray-800">{student.name}</span>
                    </div>
                    <span className="text-muted-foreground">
                      {record?.checkInTime
                        ? new Date(record.checkInTime).toLocaleTimeString('en-GB', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })
                        : '—'}
                    </span>
                    <span>
                      <StatusBadge status={record?.status ?? 'absent'} />
                    </span>
                    <button
                      onClick={() => router.push(`/admin/students/${student.id}`)}
                      className="text-indigo-600 text-xs font-medium hover:underline text-left"
                    >
                      View
                    </button>
                  </div>
                ))}
          </CardContent>
        </Card>

        {/* Cohort overview + At risk */}
        <div className="space-y-4">
          <Card className="bg-gray-900 text-white">
            <CardContent className="p-5 space-y-4">
              <p className="text-sm font-semibold">Cohort Overview</p>
              <div className="flex items-center justify-between">
                <p className="text-xs text-white/60">Overall Attendance Rate</p>
                <p className="text-xl font-bold">82%</p>
              </div>
              <div className="h-2 bg-white/20 rounded-full">
                <div className="h-full bg-indigo-400 rounded-full" style={{ width: '82%' }} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-white/10 rounded-lg p-3">
                  <p className="text-xs text-white/50">Week Avg</p>
                  <p className="text-lg font-bold">88.5%</p>
                </div>
                <div className="bg-white/10 rounded-lg p-3">
                  <p className="text-xs text-white/50">Target</p>
                  <p className="text-lg font-bold text-emerald-400">95%</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-sm font-semibold">Students At Risk</CardTitle>
                <span className="text-[10px] font-semibold bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                  URGENT
                </span>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {atRisk.length === 0 ? (
                <p className="text-xs text-muted-foreground">No at-risk students today 🎉</p>
              ) : (
                atRisk.map(({ student }) => (
                  <div key={student.id} className="flex items-center gap-3">
                    <AvatarInitials initials={student.avatarInitials} size="sm" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{student.name}</p>
                      <p className="text-xs text-muted-foreground">No check-in today</p>
                    </div>
                    <AlertTriangle className="w-4 h-4 text-red-500 flex-shrink-0" />
                  </div>
                ))
              )}
              <Button variant="outline" size="sm" className="w-full text-xs mt-1">
                Generate Warning Reports
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
