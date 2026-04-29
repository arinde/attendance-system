'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getUser } from '@/lib/auth';
import { PageHeader } from '@/components/PageHeader';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import type { User } from '../../../types';

export default function StudentSettingsPage() {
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

  if (!user) return null;

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <PageHeader title="Settings" subtitle="Manage your account preferences" />
      <Card>
        <CardContent className="p-6 space-y-5">
          <h2 className="text-sm font-semibold text-gray-800">Profile Information</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Full Name</Label>
              <Input value={user.name} readOnly className="bg-gray-50" />
            </div>
            <div className="space-y-1.5">
              <Label>Email Address</Label>
              <Input value={user.email} readOnly className="bg-gray-50" />
            </div>
          </div>
          <p className="text-xs text-muted-foreground">
            To update your profile details, contact your instructor or the Academic Office.
          </p>
          <div className="pt-2">
            <Button variant="outline" size="sm">
              Change Password
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
