'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  MessageSquare,
  CheckSquare,
  Calendar,
  StickyNote,
  Repeat,
  BarChart3,
  Settings,
  Sparkles,
  Menu,
  X,
  Search,
  Bell,
  ChevronDown,
  Zap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ThemeToggle } from '@/components/theme-toggle';
import { useRealtime } from '@/lib/hooks';
import type { Profile } from '@/lib/types';

const NAV = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/chat', label: 'Command Center', icon: MessageSquare },
  { href: '/tasks', label: 'Tasks', icon: CheckSquare },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/habits', label: 'Habits', icon: Repeat },
  { href: '/notes', label: 'Notes', icon: StickyNote },
  { href: '/insights', label: 'Insights', icon: BarChart3 },
  { href: '/settings', label: 'Settings', icon: Settings },
];

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { data: profiles } = useRealtime<Profile>('profiles');
  const profile = profiles[0];

  return (
    <div className="flex h-full flex-col">
      <Link href="/" className="flex items-center gap-3 px-5 py-5" onClick={onNavigate}>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-cyan-400 shadow-lg shadow-primary/20">
          <Sparkles className="h-5 w-5 text-white" />
        </div>
        <div className="flex flex-col">
          <span className="font-display text-[15px] font-semibold tracking-tight">LifePilot</span>
          <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">AI Assistant</span>
        </div>
      </Link>

      <nav className="flex-1 space-y-0.5 px-3 py-2">
        {NAV.map((item) => {
          const active = pathname === item.href;
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                'group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[13px] font-medium transition-all duration-200',
                active
                  ? 'bg-primary/8 text-foreground'
                  : 'text-muted-foreground hover:bg-accent/5 hover:text-foreground'
              )}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-indicator"
                  className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-r-full bg-primary"
                  transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                />
              )}
              <Icon className={cn('h-[18px] w-[18px] transition-transform duration-200', active ? 'text-primary' : 'group-hover:scale-110')} />
              {item.label}
              {item.href === '/chat' && (
                <span className="ml-auto flex h-5 items-center rounded-full bg-primary/10 px-1.5 text-[10px] font-semibold text-primary">
                  AI
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border/40 p-3">
        <Link href="/settings" className="flex items-center gap-3 rounded-xl p-2.5 transition-colors hover:bg-accent/5" onClick={onNavigate}>
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-primary/80 to-cyan-400/80 text-sm font-semibold text-white">
            {profile?.name?.charAt(0) || 'U'}
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="truncate text-[13px] font-medium">{profile?.name || 'User'}</span>
            <span className="truncate text-xs text-muted-foreground">{profile?.email || ''}</span>
          </div>
        </Link>
      </div>
    </div>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = React.useState(false);
  const [searchOpen, setSearchOpen] = React.useState(false);
  const [notificationsOpen, setNotificationsOpen] = React.useState(false);

  return (
    <div className="flex min-h-screen bg-background">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[260px] border-r border-border/40 bg-card/30 backdrop-blur-2xl lg:block">
        <SidebarContent />
      </aside>

      {/* Mobile sidebar */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-background/60 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              transition={{ type: 'spring', stiffness: 300, damping: 30 }}
              className="fixed inset-y-0 left-0 z-50 w-[260px] border-r border-border/40 bg-card shadow-2xl lg:hidden"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute right-3 top-4 rounded-lg p-1.5 text-muted-foreground hover:bg-accent/10"
              >
                <X className="h-5 w-5" />
              </button>
              <SidebarContent onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="flex flex-1 flex-col lg:ml-[260px]">
        {/* Top navbar */}
        <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border/40 bg-background/70 px-4 backdrop-blur-2xl lg:px-6">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="rounded-lg p-2 text-muted-foreground hover:bg-accent/10 lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search anything..."
                className="h-9 w-64 rounded-lg border border-border/50 bg-card/50 pl-9 pr-4 text-sm outline-none transition-all focus:border-primary/40 focus:ring-1 focus:ring-primary/20"
                onFocus={() => setSearchOpen(true)}
                onBlur={() => setTimeout(() => setSearchOpen(false), 200)}
              />
              {searchOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="absolute top-full mt-2 w-80 rounded-xl border border-border/50 bg-card/95 p-3 shadow-2xl backdrop-blur-xl"
                >
                  <p className="px-2 py-2 text-xs font-medium text-muted-foreground">Quick search</p>
                  <div className="space-y-0.5">
                    {NAV.slice(0, 5).map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent/5 hover:text-foreground"
                      >
                        <item.icon className="h-4 w-4" />
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setNotificationsOpen(!notificationsOpen)}
              className="relative rounded-lg p-2 text-muted-foreground transition-colors hover:bg-accent/10 hover:text-foreground"
            >
              <Bell className="h-[18px] w-[18px]" />
              <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-primary" />
            </button>
            <ThemeToggle />
            <AnimatePresence>
              {notificationsOpen && (
                <>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-40"
                    onClick={() => setNotificationsOpen(false)}
                  />
                  <motion.div
                    initial={{ opacity: 0, y: 4, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.98 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-4 top-14 z-50 w-80 rounded-xl border border-border/50 bg-card/95 p-4 shadow-2xl backdrop-blur-xl"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <h3 className="font-display text-sm font-semibold">Notifications</h3>
                      <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">3 new</span>
                    </div>
                    <div className="space-y-2">
                      {[
                        { icon: Zap, text: 'Task "Client call prep" is due tomorrow', time: '2m ago', color: 'text-amber-400' },
                        { icon: Bell, text: 'Weekly review reminder', time: '1h ago', color: 'text-cyan-400' },
                        { icon: Sparkles, text: 'AI suggested a focus block for today', time: '3h ago', color: 'text-primary' },
                      ].map((n, i) => (
                        <div key={i} className="flex items-start gap-2.5 rounded-lg p-2 transition-colors hover:bg-accent/5">
                          <n.icon className={cn('mt-0.5 h-4 w-4 shrink-0', n.color)} />
                          <div className="flex-1">
                            <p className="text-xs leading-relaxed text-foreground">{n.text}</p>
                            <p className="mt-0.5 text-[10px] text-muted-foreground">{n.time}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
