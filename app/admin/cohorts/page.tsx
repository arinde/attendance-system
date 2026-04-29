'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Layers } from 'lucide-react';
import { getUser } from '@/lib/auth';
import { getCohorts } from '@/lib/api/cohorts';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import type { Cohort } from '../../../types';

export default function AdminCohortsPage() {
  const router = useRouter();
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'admin') {
      router.replace('/login');
      return;
    }
    getCohorts()
      .then(setCohorts)
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <PageHeader
        title="Cohorts"
        subtitle="Manage all academy cohorts and their schedules."
        action={
          <Button
            onClick={() => router.push('/admin/cohorts/new')}
            className="gap-1.5 bg-indigo-600 hover:bg-indigo-700"
          >
            <Plus className="w-4 h-4" />
            New Cohort
          </Button>
        }
      />
      {loading ? (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {cohorts.map((c) => (
            <Card key={c.id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-5 flex items-start gap-4">
                <div className="p-2.5 bg-indigo-50 rounded-lg">
                  <Layers className="w-5 h-5 text-indigo-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-semibold text-gray-900">{c.name}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{c.description}</p>
                  <div className="flex gap-4 mt-2 text-xs text-muted-foreground">
                    <span>
                      📅 {c.startDate} — {c.endDate}
                    </span>
                    <span>👨‍🏫 {c.instructor}</span>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => router.push(`/admin/students?cohort=${c.id}`)}
                >
                  View Students
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
