'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import {
  User, Bell, Palette, Moon, Sun, Monitor, Check,
  Sparkles, CreditCard, Link2, Shield, LogOut,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { supabase } from '@/lib/supabase';
import { useRealtime } from '@/lib/hooks';
import type { Profile } from '@/lib/types';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { MotionCard } from '@/components/motion';

const NOTIFICATION_ITEMS = [
  { key: 'taskReminders', label: 'Task reminders', description: 'Get notified about upcoming and overdue tasks' },
  { key: 'eventAlerts', label: 'Event alerts', description: 'Receive alerts before calendar events start' },
  { key: 'habitNudges', label: 'Habit nudges', description: 'Gentle reminders to keep your streaks alive' },
  { key: 'weeklyReview', label: 'Weekly review', description: 'A summary of your productivity every Sunday' },
  { key: 'aiSuggestions', label: 'AI suggestions', description: 'Let AI proactively suggest ways to improve your day' },
] as const;

export default function SettingsPage() {
  const { data: profiles } = useRealtime<Profile>('profiles');
  const { theme, setTheme } = useTheme();
  const profile = profiles[0];
  const [form, setForm] = React.useState({ name: '', email: '', bio: '' });
  const [notifications, setNotifications] = React.useState<Record<string, boolean>>({
    taskReminders: true, eventAlerts: true, habitNudges: true, weeklyReview: false, aiSuggestions: true,
  });

  React.useEffect(() => {
    if (profile) setForm({ name: profile.name || '', email: profile.email || '', bio: profile.bio || '' });
  }, [profile]);

  const handleSaveProfile = async () => {
    if (!profile) return;
    await supabase.from('profiles').update({
      name: form.name.trim() || 'User', email: form.email.trim(), bio: form.bio.trim(),
    }).eq('id', profile.id);
    toast.success('Profile updated');
  };

  const themes = [
    { key: 'light', label: 'Light', icon: Sun },
    { key: 'dark', label: 'Dark', icon: Moon },
    { key: 'system', label: 'System', icon: Monitor },
  ];

  return (
    <div className="mx-auto max-w-3xl space-y-6 p-4 lg:p-8">
      <PageHeader title="Settings" description="Manage your profile and preferences." />

      <MotionCard>
        <Card className="glass-card p-6">
          <div className="mb-6 flex items-center gap-2">
            <User className="h-4 w-4 text-primary" />
            <h2 className="font-display text-lg font-semibold">Profile</h2>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-cyan-400 text-2xl font-semibold text-white shadow-lg shadow-primary/20">
              {form.name.charAt(0) || 'U'}
            </div>
            <div>
              <p className="font-display text-lg font-semibold">{form.name || 'User'}</p>
              <p className="text-sm text-muted-foreground">{form.email || 'No email set'}</p>
            </div>
          </div>
          <div className="mt-6 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Your name" /></div>
              <div className="space-y-2"><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="you@example.com" /></div>
            </div>
            <div className="space-y-2"><Label>Bio</Label><Textarea value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} placeholder="Tell us about yourself..." rows={3} /></div>
            <div className="flex justify-end">
              <Button onClick={handleSaveProfile} className="glow-sm"><Check className="mr-1.5 h-4 w-4" />Save Changes</Button>
            </div>
          </div>
        </Card>
      </MotionCard>

      <MotionCard delay={0.1}>
        <Card className="glass-card p-6">
          <div className="mb-6 flex items-center gap-2">
            <Palette className="h-4 w-4 text-primary" />
            <h2 className="font-display text-lg font-semibold">Appearance</h2>
          </div>
          <div className="grid grid-cols-3 gap-3">
            {themes.map((t) => {
              const Icon = t.icon;
              const active = theme === t.key;
              return (
                <button key={t.key} onClick={() => setTheme(t.key)}
                  className={cn('flex flex-col items-center gap-2 rounded-xl border p-4 transition-all', active ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-accent/5')}>
                  <Icon className="h-5 w-5" />
                  <span className="text-sm font-medium">{t.label}</span>
                  {active && <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary text-primary-foreground"><Check className="h-2.5 w-2.5" /></span>}
                </button>
              );
            })}
          </div>
        </Card>
      </MotionCard>

      <MotionCard delay={0.15}>
        <Card className="glass-card p-6">
          <div className="mb-6 flex items-center gap-2">
            <Bell className="h-4 w-4 text-primary" />
            <h2 className="font-display text-lg font-semibold">Notifications</h2>
          </div>
          <div className="space-y-1">
            {NOTIFICATION_ITEMS.map((item) => (
              <div key={item.key} className="flex items-center justify-between gap-4 rounded-lg p-3 transition-colors hover:bg-accent/5">
                <div className="flex-1">
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.description}</p>
                </div>
                <Switch checked={notifications[item.key]} onCheckedChange={(checked) => { setNotifications((p) => ({ ...p, [item.key]: checked })); toast.success(`${item.label} ${checked ? 'enabled' : 'disabled'}`); }} />
              </div>
            ))}
          </div>
        </Card>
      </MotionCard>

      <MotionCard delay={0.2}>
        <Card className="glass-card p-6">
          <div className="mb-6 flex items-center gap-2">
            <CreditCard className="h-4 w-4 text-primary" />
            <h2 className="font-display text-lg font-semibold">Billing</h2>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between rounded-xl border border-primary/20 bg-primary/5 p-4">
              <div>
                <p className="font-display text-sm font-semibold">Pro Plan</p>
                <p className="text-xs text-muted-foreground">$9.99/month · Renews Jan 15, 2026</p>
              </div>
              <Button variant="outline" size="sm">Manage</Button>
            </div>
            <div className="flex items-center gap-3 rounded-lg p-3 transition-colors hover:bg-accent/5">
              <Shield className="h-4 w-4 text-muted-foreground" />
              <div className="flex-1">
                <p className="text-sm font-medium">Payment Method</p>
                <p className="text-xs text-muted-foreground">Visa ending in 4242</p>
              </div>
              <Button variant="ghost" size="sm" className="text-xs">Update</Button>
            </div>
          </div>
        </Card>
      </MotionCard>

      <MotionCard delay={0.25}>
        <Card className="relative overflow-hidden border-primary/30 bg-gradient-to-br from-primary/5 to-cyan-500/5 p-6 backdrop-blur-xl">
          <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-primary/10 blur-3xl" />
          <div className="relative flex items-start gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-cyan-400">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="font-display text-lg font-semibold">AI Assistant</h2>
              <p className="mt-1 text-sm text-muted-foreground">Your AI assistant learns from your tasks, calendar, and habits to give personalized suggestions. Data is processed securely and never shared.</p>
              <div className="mt-4 flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-xs text-muted-foreground">AI assistant is active</span>
              </div>
            </div>
          </div>
        </Card>
      </MotionCard>
    </div>
  );
}
