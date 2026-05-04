'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, QrCode, Info } from 'lucide-react';
import { getUser } from '@/lib/auth';
import { getTodayRecord, checkIn } from '@/lib/api/attendance';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { StatusBadge } from '@/components/StatusBadge';
import type { AttendanceRecord, User } from '../../../types';

export default function StudentCheckInPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [todayRecord, setTodayRecord] = useState<AttendanceRecord | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const today = new Date();
  const dateLabel = today.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'student') {
      router.replace('/login');
      return;
    }
    setUser(u);

    getTodayRecord(u.id)
      .then(setTodayRecord)
      .catch(() => setTodayRecord(null))
      .finally(() => setLoading(false));
  }, [router]);

  console.log('Today record:', todayRecord);

  async function handleCheckIn() {
    if (!user || !user.cohortId) return;
    setSubmitting(true);
    setError(null);
    try {
      const record = await checkIn(user.id, user.cohortId);
      setTodayRecord(record);
    } catch {
      setError('Check-in failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="p-6 max-w-lg mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-1">Check In</h1>
      <p className="text-sm text-muted-foreground mb-6">Mark your attendance for today's session</p>

      <Card className="shadow-sm">
        <CardContent className="p-6 space-y-6">
          {/* Date + status */}
          <div className="text-center space-y-2">
            <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
              <CheckCircle2 className="w-4 h-4" />
              <span>{dateLabel}</span>
            </div>
            <span className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 text-xs font-medium px-3 py-1 rounded-full border border-indigo-100">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 inline-block" />
              Class is in session
            </span>
          </div>

          {/* QR icon */}
          <div className="flex justify-center">
            <div className="w-28 h-28 rounded-full bg-indigo-100 flex items-center justify-center">
              <QrCode className="w-14 h-14 text-indigo-600" />
            </div>
          </div>

          {loading ? (
            <Skeleton className="h-24 w-full rounded-xl" />
          ) : todayRecord ? (
            /* Already checked in */
            <div className="text-center space-y-3">
              <p className="text-lg font-semibold text-gray-800">You're checked in!</p>
              <StatusBadge status={todayRecord.status} />
              {todayRecord.checkInTime && (
                <p className="text-sm text-muted-foreground">
                  Recorded at{' '}
                  {new Date(todayRecord.checkInTime).toLocaleTimeString('en-GB', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              )}
            </div>
          ) : (
            /* Not yet checked in */
            <div className="text-center space-y-3">
              <p className="text-lg font-semibold text-gray-800">You haven't checked in yet</p>
              <p className="text-sm text-muted-foreground">
                The check-in window for <strong>Frontend Engineering</strong> started at 09:00 AM.
                Please mark your presence now.
              </p>
              {error && <p className="text-sm text-red-500">{error}</p>}
              <Button
                onClick={handleCheckIn}
                disabled={submitting}
                className="w-full bg-indigo-600 hover:bg-indigo-700 gap-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                {submitting ? 'Checking in...' : 'Check In Now'}
              </Button>
            </div>
          )}

          {/* Check-in window info */}
          <div className="flex items-center justify-between bg-gray-50 rounded-lg px-4 py-3 text-sm">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <Info className="w-3.5 h-3.5" />
              Checking window:
            </span>
            <span className="font-medium text-gray-800">09:00 — 09:15</span>
          </div>

          <p className="text-xs text-center text-muted-foreground">
            📍 Verified Campus Wi-Fi Required &nbsp;·&nbsp; v2.4.1
          </p>
        </CardContent>
      </Card>

      <p className="text-xs text-center text-muted-foreground mt-4">
        Facing issues? Contact the{' '}
        <span className="text-indigo-600 cursor-pointer">Academic Office</span> or use the help
        button at the top.
      </p>
    </div>
  );
}
