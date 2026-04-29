'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { PageHeader } from '@/components/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { QrCode } from 'lucide-react';

export default function AdminCheckInPage() {
  const router = useRouter();
  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'admin') router.replace('/login');
  }, [router]);

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <PageHeader title="Check In" subtitle="Monitor today's live check-in activity." />
      <Card>
        <CardContent className="p-10 flex flex-col items-center gap-4 text-center">
          <div className="w-20 h-20 bg-indigo-100 rounded-full flex items-center justify-center">
            <QrCode className="w-10 h-10 text-indigo-600" />
          </div>
          <p className="text-sm font-medium text-gray-700">Real-time check-in monitoring panel</p>
          <p className="text-xs text-muted-foreground max-w-xs">
            This view shows live check-in activity. For a full daily breakdown, use the{' '}
            <button
              onClick={() => router.push('/admin/attendance')}
              className="text-indigo-600 hover:underline"
            >
              Attendance page
            </button>
            .
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
