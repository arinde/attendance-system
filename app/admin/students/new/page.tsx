'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { UserPlus, RefreshCw, CheckCircle2, X } from 'lucide-react';
import { getUser } from '@/lib/auth';
import { createStudent } from '@/lib/api/users';
import { getCohorts } from '@/lib/api/cohorts';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import type { Cohort } from '../../../../types';

function generatePassword() {
  const words = ['Welcome', 'Academy', 'Cohort', 'Student'];
  const word = words[Math.floor(Math.random() * words.length)];
  return `${word}${Math.floor(1000 + Math.random() * 9000)}!`;
}

export default function AddStudentPage() {
  const router = useRouter();
  const [cohorts, setCohorts] = useState<Cohort[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('WelcomeAcademy2024!');
  const [cohortId, setCohortId] = useState<string>('');
  const [enrolledDate, setEnrolledDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [createdName, setCreatedName] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const u = getUser();
    if (!u || u.role !== 'admin') {
      router.replace('/login');
      return;
    }
    getCohorts().then(setCohorts).catch(console.error);
  }, [router]);

  async function handleSubmit() {
    if (!name || !email || !cohortId || !enrolledDate) {
      setError('Please fill in all required fields.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      await createStudent({
        name,
        email,
        password,
        cohortId: parseInt(cohortId),
        enrolledDate,
      });
      setCreatedName(name);
      setSuccess(true);
      setName('');
      setEmail('');
      setCohortId('');
      setEnrolledDate('');
      setPassword(generatePassword());
    } catch {
      setError('Failed to create student. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-6">
      {/* Breadcrumb */}
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <button onClick={() => router.push('/admin/students')} className="hover:text-gray-700">
          Students
        </button>
        <span>›</span>
        <span className="text-gray-800 font-medium">Add New Student</span>
      </div>

      {/* Success toast */}
      {success && (
        <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 rounded-xl p-4">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 flex-shrink-0 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-semibold text-emerald-800">Student created successfully!</p>
            <p className="text-xs text-emerald-600">{createdName} can now log in.</p>
          </div>
          <button onClick={() => setSuccess(false)}>
            <X className="w-4 h-4 text-emerald-600" />
          </button>
        </div>
      )}

      <div>
        <h1 className="text-2xl font-bold text-gray-900">Add New Student</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Register a new student to the academy attendance system.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <Card className="lg:col-span-2">
          <CardContent className="p-6 space-y-6">
            {/* Personal details */}
            <div>
              <h2 className="text-sm font-semibold text-gray-800 flex items-center gap-2 mb-4">
                <UserPlus className="w-4 h-4 text-muted-foreground" />
                Personal Details
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Full Name</Label>
                  <Input
                    placeholder="e.g. Ada Okafor"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Email Address</Label>
                  <Input
                    placeholder="ada.okafor@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                  />
                </div>
              </div>

              <div className="mt-4 space-y-1.5">
                <Label>Temporary Password</Label>
                <div className="relative">
                  <Input value={password} readOnly className="font-mono pr-24" />
                  <button
                    type="button"
                    onClick={() => setPassword(generatePassword())}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-indigo-600 flex items-center gap-1 font-medium"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Regenerate
                  </button>
                </div>
                <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-md px-3 py-2 mt-1">
                  ⚠️ <strong>Important:</strong> This password is shown in plain text. Please ensure
                  the student changes it immediately upon their first successful login.
                </p>
              </div>
            </div>

            {/* Cohort assignment */}
            <div>
              <h2 className="text-sm font-semibold text-gray-800 flex items-center gap-2 mb-4">
                🎓 Cohort Assignment
              </h2>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Select Cohort</Label>
                  <select
                    className="w-full border rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    value={cohortId}
                    onChange={(e) => setCohortId(e.target.value)}
                  >
                    <option value="">Choose a cohort</option>
                    {cohorts.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label>Enrolment Date</Label>
                  <Input
                    type="date"
                    value={enrolledDate}
                    onChange={(e) => setEnrolledDate(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {error && <p className="text-sm text-red-500">{error}</p>}

            <div className="flex items-center justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => router.push('/admin/students')}>
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={loading}
                className="gap-1.5 bg-indigo-600 hover:bg-indigo-700"
              >
                <UserPlus className="w-4 h-4" />
                {loading ? 'Creating...' : 'Create Student'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Sidebar info */}
        <div className="space-y-4">
          <Card>
            <CardContent className="p-5">
              <p className="text-sm font-semibold text-gray-800 mb-3">Registration Stats</p>
              <div className="flex items-center justify-between text-sm mb-2">
                <span className="text-muted-foreground">Capacity Filled</span>
                <span className="font-semibold">84%</span>
              </div>
              <div className="h-2 bg-gray-100 rounded-full">
                <div className="h-full bg-indigo-600 rounded-full" style={{ width: '84%' }} />
              </div>
              <div className="flex items-center justify-between text-xs text-muted-foreground mt-1.5">
                <span>420 Registered</span>
                <span>500 Total Seats</span>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-indigo-50 border-indigo-100">
            <CardContent className="p-5">
              <p className="text-sm font-semibold text-gray-800 mb-2">Need help?</p>
              <p className="text-xs text-muted-foreground mb-3">
                Read our documentation on managing student records and cohort transfers.
              </p>
              <button className="text-xs text-indigo-600 font-medium hover:underline">
                View Guide →
              </button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
