'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';

import { BarChart, ChartArea, Check, Eye, EyeOff, GraduationCap, Shield } from 'lucide-react';
import { setUser } from '@/lib/auth';
import axios from 'axios';

export default function LoginPage() {
  const router = useRouter();

  const [role, setRole] = useState<'student' | 'admin'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.SubmitEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // const res = await fetch(
      //   `http://localhost:3001/users?email=${encodeURIComponent(email)}&password=${encodeURIComponent(password)}`
      // );

      const res = await axios.get('http://localhost:3001/users', {
        params: { email, password },
      });

      // if (!res.ok) {
      //   throw new Error("Network error");
      // }

      const users = res.data;

      // JSON Server returns an array
      if (!users.length) {
        throw new Error('Invalid email or password');
      }

      const user = users[0];

      // 🚨 IMPORTANT: enforce role match (since you have toggle)
      if (user.role !== role) {
        throw new Error(`You are not registered as a ${role}`);
      }

      // ✅ store full user (better than partial)
      setUser(user);

      // ✅ redirect
      if (user.role === 'admin') {
        router.push('/admin/dashboard');
      } else {
        router.push('/student/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen grid grid-cols-1 md:grid-cols-2">
      {/* LEFT PANEL */}
      <div className="hidden md:flex flex-col justify-between bg-[#0B1533] text-white p-12">
        <div className="text-sm tracking-widest opacity-80">ACADEMY</div>

        <div>
          <h1 className="text-5xl font-bold leading-tight">
            Track attendance.
            <br />
            Stay accountable.
          </h1>

          <div className="mt-10 space-y-6 text-gray-300">
            <Feature icon={<Check size={16} />} text="Check in with one tap" />
            <Feature icon={<BarChart size={16} />} text="See your monthly progress" />
            <Feature icon={<Shield size={16} />} text="Role-based access" />
          </div>
        </div>

        <div className="text-sm text-blue-400">Frontend Engineering · Cohort 3</div>
      </div>

      {/* RIGHT PANEL */}
      <div className="flex items-center justify-center bg-gray-100 p-6">
        <Card className="w-full max-w-md shadow-lg rounded-2xl">
          <CardContent className="p-8 space-y-6">
            {/* HEADER */}
            <div className="flex flex-col items-center space-y-3">
              <div className="bg-indigo-500 p-3 rounded-xl text-white">
                <GraduationCap />
              </div>
              <h2 className="text-xl font-semibold">Welcome back</h2>
              <p className="text-sm text-muted-foreground">Sign in to your academy account</p>
            </div>

            {/* FORM */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {/* EMAIL */}
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="rounded-sm"
                  data-testid="email-input"
                />
              </div>

              {/* PASSWORD */}
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="rounded-sm"
                    data-testid="password-input"
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* ERROR */}
              {error && (
                <p data-testid="login-error" className="text-sm text-red-500 text-center">
                  {error}
                </p>
              )}

              {/* BUTTON */}
              <Button
                type="submit"
                // disabled={loading || !email || !password}
                className="w-full bg-indigo-600 hover:bg-indigo-700 rounded-sm"
                data-testid="login-btn"
              >
                {loading ? 'Signing in...' : 'Sign In'}
              </Button>
            </form>

            {/* FOOTER */}
            <p className="text-sm text-center text-muted-foreground">
              Forgot your password?{' '}
              <span className="text-indigo-600 cursor-pointer">Contact your instructor</span>
            </p>

            {/* ROLE SWITCH */}
            <div className="flex justify-center gap-3 pt-4">
              <span
                onClick={() => setRole('student')}
                className={`cursor-pointer px-4 py-1 text-sm rounded-full ${
                  role === 'student' ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-200 text-gray-700'
                }`}
              >
                ● STUDENT
              </span>

              <span
                data-testid="admin-btn"
                onClick={() => setRole('admin')}
                className={`cursor-pointer px-4 py-1 text-sm rounded-full ${
                  role === 'admin' ? 'bg-indigo-100 text-indigo-600' : 'bg-gray-200 text-gray-700'
                }`}
              >
                ● ADMIN
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Feature({ text, icon }: { text: string; icon?: React.ReactNode }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 rounded-md bg-indigo-500/20 flex items-center justify-center">
        {icon}
      </div>
      <span>{text}</span>
    </div>
  );
}
