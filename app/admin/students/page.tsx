'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Plus } from 'lucide-react';
import { getUser } from '@/lib/auth';
import { useStudents } from '@/lib/hooks/useStudents';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

function AttendanceRing({ pct }: { pct: number }) {
  const r = 28;
  const circ = 2 * Math.PI * r;
  const color = pct >= 80 ? '#16a34a' : pct >= 70 ? '#d97706' : '#dc2626';
  return (
    <svg width="72" height="72" viewBox="0 0 72 72" className="flex-shrink-0">
      <circle cx="36" cy="36" r={r} fill="none" stroke="#e5e7eb" strokeWidth="6" />
      <circle
        cx="36"
        cy="36"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="6"
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - pct / 100)}
        strokeLinecap="round"
        transform="rotate(-90 36 36)"
      />
      <text x="36" y="40" textAnchor="middle" fontSize="13" fontWeight="700" fill={color}>
        {pct}%
      </text>
    </svg>
  );
}

function riskBadge(pct: number) {
  if (pct >= 80) return { label: 'GOOD', className: 'bg-emerald-100 text-emerald-700' };
  if (pct >= 70) return { label: 'AT RISK', className: 'bg-amber-100 text-amber-700' };
  return { label: 'CRITICAL', className: 'bg-red-100 text-red-700' };
}

export default function AdminStudentsPage() {
  const router = useRouter();
  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'admin') router.replace('/login');
  }, [router]);

  const { data: students = [], isLoading } = useStudents();

  // Mock attendance percentages — in real impl fetch from attendance records
  const mockPct: Record<number, number> = {
    2: 84,
    3: 80,
    4: 75,
    5: 72,
    6: 70,
    7: 65,
    8: 60,
    9: 68,
  };

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <PageHeader
        title="Students"
        subtitle="Manage academic records and monitor attendance health across all active cohorts."
        action={
          <Button
            onClick={() => router.push('/admin/students/new')}
            className="gap-1.5 bg-indigo-600 hover:bg-indigo-700"
          >
            <Plus className="w-4 h-4" />
            Add Student
          </Button>
        }
      />

      {/* Filters */}
      <div className="flex items-center gap-3">
        <select className="border rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500">
          <option>All Cohorts</option>
          <option>Cohort 3</option>
        </select>
        <select className="border rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500">
          <option>Attendance: High to Low</option>
          <option>Attendance: Low to High</option>
          <option>Name A–Z</option>
        </select>
        <span className="ml-auto text-sm text-muted-foreground">
          Showing {students.length} of {students.length} students
        </span>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-36 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {students
            .slice()
            .sort((a, b) => (mockPct[b.id] ?? 0) - (mockPct[a.id] ?? 0))
            .map((student) => {
              const pct = mockPct[student.id] ?? 0;
              const { label, className } = riskBadge(pct);
              const present = Math.round((pct / 100) * 50);
              return (
                <Card key={student.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4 flex items-center gap-4">
                    <AttendanceRing pct={pct} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-0.5">
                        <p className="text-sm font-semibold text-gray-900 truncate">
                          {student.name}
                        </p>
                        <span
                          className={cn(
                            'text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0',
                            className,
                          )}
                        >
                          {label}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground truncate">{student.email}</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        Present: {present} &nbsp; Late: 3 &nbsp; Absent: {50 - present}
                      </p>
                      <button
                        onClick={() => router.push(`/admin/students/${student.id}`)}
                        className="text-xs text-indigo-600 hover:underline mt-1 flex items-center gap-1"
                      >
                        View Profile ↗
                      </button>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
        </div>
      )}

      {/* Legend */}
      <div className="flex items-center gap-6 text-xs text-muted-foreground border-t pt-4">
        <span className="font-semibold text-gray-700 uppercase tracking-wide">
          Attendance Legend:
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
          Good (&gt;80%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
          At Risk (70–80%)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500" />
          Critical (&lt;70%)
        </span>
      </div>
    </div>
  );
}
