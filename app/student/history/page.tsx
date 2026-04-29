'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Download, Filter } from 'lucide-react';
import { getUser } from '@/lib/auth';
import { useStudentAttendance } from '@/lib/hooks/useStudentAttendance';
import { StatusBadge } from '@/components/StatusBadge';
import { PageHeader } from '@/components/PageHeader';
import { StatCard } from '@/components/StatCard';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Card, CardContent } from '@/components/ui/card';
import { CheckCircle2, Clock, XCircle, CalendarDays } from 'lucide-react';
import type { User } from '../../../types';

const TABS = ['All', 'Feb', 'Mar', 'Apr'];
const PAGE_SIZE = 10;

export default function StudentHistoryPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('All');
  const [page, setPage] = useState(1);

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'student') {
      router.replace('/login');
      return;
    }
    setUser(u);
  }, [router]);

  const { data: records = [], isLoading } = useStudentAttendance(user?.id ?? null);

  const monthMap: Record<string, string> = {
    Feb: '02',
    Mar: '03',
    Apr: '04',
  };

  const filtered =
    activeTab === 'All'
      ? records
      : records.filter((r) => r.date.startsWith(`2026-${monthMap[activeTab]}`));

  const sorted = [...filtered].sort((a, b) => b.date.localeCompare(a.date));
  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const present = records.filter((r) => r.status === 'present').length;
  const late = records.filter((r) => r.status === 'late').length;
  const absent = records.filter((r) => r.status === 'absent').length;
  const total = records.length;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <PageHeader
        title="My Attendance History"
        subtitle={`Cohort 3 · Feb 2026 — Present`}
        action={
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="gap-1.5">
              <Filter className="w-3.5 h-3.5" />
              Filter
            </Button>
            <Button size="sm" className="gap-1.5 bg-indigo-600 hover:bg-indigo-700">
              <Download className="w-3.5 h-3.5" />
              Export CSV
            </Button>
          </div>
        }
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard
          label={`${total} Total Days`}
          value="100%"
          icon={<CalendarDays className="w-4 h-4 text-indigo-600" />}
          iconBg="bg-indigo-50"
          badge="Base Tracking"
        />
        <StatCard
          label={`${present} Present`}
          value={`${total > 0 ? Math.round((present / total) * 100) : 0}%`}
          icon={<CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          iconBg="bg-emerald-50"
        />
        <StatCard
          label={`${late} Late`}
          value={`${total > 0 ? Math.round((late / total) * 100) : 0}%`}
          icon={<Clock className="w-4 h-4 text-amber-600" />}
          iconBg="bg-amber-50"
        />
        <StatCard
          label={`${absent} Absent`}
          value={`${total > 0 ? Math.round((absent / total) * 100) : 0}%`}
          icon={<XCircle className="w-4 h-4 text-red-500" />}
          iconBg="bg-red-50"
        />
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {/* Tabs */}
          <div className="flex items-center gap-1 px-4 pt-4 border-b">
            {TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setPage(1);
                }}
                className={`px-4 py-2 text-sm font-medium rounded-t-md border-b-2 transition-colors ${
                  activeTab === tab
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-muted-foreground hover:text-gray-700'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Table header */}
          <div className="grid grid-cols-5 px-4 py-3 text-xs font-semibold text-muted-foreground uppercase tracking-wide border-b bg-gray-50">
            <span>Date</span>
            <span>Day</span>
            <span>Status</span>
            <span>Check-in Time</span>
            <span>Note</span>
          </div>

          {/* Rows */}
          {isLoading ? (
            <div className="space-y-3 p-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-10 w-full" />
              ))}
            </div>
          ) : paginated.length === 0 ? (
            <p className="text-center text-sm text-muted-foreground py-12">No records found.</p>
          ) : (
            paginated.map((rec) => {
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

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t bg-gray-50">
              <p className="text-xs text-muted-foreground">
                Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, sorted.length)} of{' '}
                {sorted.length} records
              </p>
              <div className="flex items-center gap-1">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  ← Previous
                </Button>
                {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => i + 1).map((p) => (
                  <Button
                    key={p}
                    variant={p === page ? 'default' : 'outline'}
                    size="sm"
                    className={
                      p === page ? 'bg-indigo-600 hover:bg-indigo-700 w-8 h-8 p-0' : 'w-8 h-8 p-0'
                    }
                    onClick={() => setPage(p)}
                  >
                    {p}
                  </Button>
                ))}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  Next →
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
