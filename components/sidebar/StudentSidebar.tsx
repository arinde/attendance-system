'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  LayoutDashboard,
  QrCode,
  CalendarDays,
  History,
  Settings,
  LogOut,
  GraduationCap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { clearUser, getUser } from '@/lib/auth';
import { AvatarInitials } from '@/components/AvatarInitials';

const navItems = [
  { label: 'Dashboard', href: '/student/dashboard', icon: LayoutDashboard },
  { label: 'Check In', href: '/student/check-in', icon: QrCode },
  { label: 'Attendance', href: '/student/attendance', icon: CalendarDays },
  { label: 'History', href: '/student/history', icon: History },
  { label: 'Settings', href: '/student/settings', icon: Settings },
];

export function StudentSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const user = getUser();

  function handleSignOut() {
    clearUser();
    router.push('/login');
  }

  return (
    <aside className="w-60 min-h-screen bg-[#0f1729] text-white flex flex-col flex-shrink-0">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center">
            <GraduationCap className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-semibold leading-tight">Academy Portal</p>
            <p className="text-[10px] text-white/40 uppercase tracking-widest">Attendance System</p>
          </div>
        </div>
      </div>

      {/* User info */}
      {user && (
        <div className="px-5 py-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <AvatarInitials
              initials={user.avatarInitials}
              size="md"
              className="bg-indigo-500/30 text-indigo-200"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user.name}</p>
              <p className="text-[11px] text-white/40 uppercase tracking-wide">
                Student · Cohort 3
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5">
        {navItems.map(({ label, href, icon: Icon }) => {
          const active = pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
                active
                  ? 'bg-indigo-600 text-white'
                  : 'text-white/60 hover:text-white hover:bg-white/5',
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* Sign out */}
      <div className="px-3 py-4 border-t border-white/10">
        <button
          onClick={handleSignOut}
          className="flex items-center gap-3 w-full px-3 py-2.5 rounded-lg text-sm font-medium text-white/60 hover:text-white hover:bg-white/5 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
