'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import {
  Plus, Flame, Trash2, Check, Brain, Book, Dumbbell, Droplet,
  Coffee, Moon, Sun, Heart, Code, Music, PenTool, type LucideIcon,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useRealtime } from '@/lib/hooks';
import { type Habit, HABIT_COLORS, todayKey } from '@/lib/types';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { MotionCard, StaggerContainer, StaggerItem } from '@/components/motion';

const ICONS: Record<string, LucideIcon> = {
  brain: Brain, book: Book, dumbbell: Dumbbell, droplet: Droplet,
  coffee: Coffee, moon: Moon, sun: Sun, heart: Heart, code: Code,
  music: Music, pen: PenTool, check: Check,
};
const ICON_KEYS = Object.keys(ICONS);
const WEEK_DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S'];

function ProgressRing({ value, size = 120, stroke = 8, gradientId }: { value: number; size?: number; stroke?: number; gradientId: string }) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;
  return (
    <svg width={size} height={size} className="-rotate-90">
      <defs>
        <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="hsl(var(--primary))" />
          <stop offset="100%" stopColor="hsl(199 89% 65%)" />
        </linearGradient>
      </defs>
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth={stroke} opacity={0.3} />
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={`url(#${gradientId})`} strokeWidth={stroke} strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} className="transition-all duration-700" />
    </svg>
  );
}

export default function HabitsPage() {
  const { data: habits } = useRealtime<Habit>('habits');
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [form, setForm] = React.useState({ name: '', icon: 'brain', color: HABIT_COLORS[0], goal_per_week: 7 });

  const today = todayKey();
  const currentDayIdx = (new Date().getDay() + 6) % 7;

  const handleAdd = async () => {
    if (!form.name.trim()) { toast.error('Habit name is required'); return; }
    await supabase.from('habits').insert({ name: form.name.trim(), icon: form.icon, color: form.color, goal_per_week: form.goal_per_week });
    toast.success('Habit created');
    setDialogOpen(false);
    setForm({ name: '', icon: 'brain', color: HABIT_COLORS[0], goal_per_week: 7 });
  };

  const toggleHabit = async (id: string, date: string) => {
    const habit = habits.find((h) => h.id === id);
    if (!habit) return;
    const done = habit.completed_dates?.includes(date);
    const newDates = done ? habit.completed_dates.filter((d) => d !== date) : [...(habit.completed_dates || []), date];
    const newStreak = done ? Math.max(0, habit.streak - 1) : habit.streak + 1;
    const newBest = Math.max(newStreak, habit.best_streak);
    await supabase.from('habits').update({ completed_dates: newDates, streak: newStreak, best_streak: newBest }).eq('id', id);
  };

  const completedToday = habits.filter((h) => h.completed_dates?.includes(today)).length;
  const overallRate = habits.length ? Math.round((completedToday / habits.length) * 100) : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 lg:p-8">
      <PageHeader title="Habits" description="Build streaks, one day at a time.">
        <Button onClick={() => setDialogOpen(true)} className="glow-sm"><Plus className="mr-1.5 h-4 w-4" /> New Habit</Button>
      </PageHeader>

      <StaggerContainer className="grid gap-4 sm:grid-cols-3">
        <StaggerItem>
          <Card className="flex items-center gap-4 glass-card p-5">
            <div className="relative flex h-16 w-16 items-center justify-center">
              <ProgressRing value={overallRate} size={64} stroke={6} gradientId="summary-ring" />
              <span className="absolute font-display text-sm font-semibold">{overallRate}%</span>
            </div>
            <div><p className="text-sm text-muted-foreground">Today</p><p className="font-display text-xl font-semibold">{completedToday}/{habits.length}</p><p className="text-xs text-muted-foreground">habits done</p></div>
          </Card>
        </StaggerItem>
        <StaggerItem>
          <Card className="flex items-center gap-4 glass-card p-5">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20"><Flame className="h-7 w-7 text-amber-400" /></div>
            <div><p className="text-sm text-muted-foreground">Best streak</p><p className="font-display text-xl font-semibold">{Math.max(...habits.map((h) => h.streak), 0)} days</p><p className="text-xs text-muted-foreground">keep it going!</p></div>
          </Card>
        </StaggerItem>
        <StaggerItem>
          <Card className="flex items-center gap-4 glass-card p-5">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-500/20"><Check className="h-7 w-7 text-emerald-400" /></div>
            <div><p className="text-sm text-muted-foreground">Total completions</p><p className="font-display text-xl font-semibold">{habits.reduce((sum, h) => sum + (h.completed_dates?.length || 0), 0)}</p><p className="text-xs text-muted-foreground">all time</p></div>
          </Card>
        </StaggerItem>
      </StaggerContainer>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {habits.length === 0 && (
          <Card className="col-span-full border-dashed border-border/50 bg-card/30 p-12 text-center">
            <Flame className="mx-auto mb-3 h-8 w-8 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">No habits yet. Create one to start building streaks.</p>
          </Card>
        )}
        {habits.map((habit, i) => {
          const Icon = ICONS[habit.icon] || Check;
          const doneToday = habit.completed_dates?.includes(today);
          const weekProgress = Math.min(((habit.completed_dates?.length || 0) / Math.max(habit.goal_per_week, 1)) * 100, 100);
          const gradientId = `habit-${habit.id}`;
          return (
            <MotionCard key={habit.id} delay={i * 0.05}>
              <Card className="group relative overflow-hidden glass-card p-6">
                <div className={cn('absolute -right-8 -top-8 h-24 w-24 rounded-full bg-gradient-to-br opacity-10 blur-2xl', habit.color)} />
                <div className="relative">
                  <div className="flex items-start justify-between">
                    <div className={cn('flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br shadow-lg', habit.color)}><Icon className="h-6 w-6 text-white" /></div>
                    <button onClick={async () => { await supabase.from('habits').delete().eq('id', habit.id); toast.success('Habit deleted'); }} className="rounded-md p-1.5 text-muted-foreground opacity-0 transition-opacity hover:bg-destructive/10 hover:text-destructive group-hover:opacity-100"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold">{habit.name}</h3>
                  <div className="mt-2 flex items-center gap-1.5"><Flame className={cn('h-4 w-4', habit.streak > 0 ? 'text-amber-400' : 'text-muted-foreground')} /><span className="text-sm font-medium">{habit.streak}</span><span className="text-xs text-muted-foreground">day streak</span></div>
                  <div className="mt-4 flex items-center justify-center">
                    <div className="relative flex h-28 w-28 items-center justify-center">
                      <ProgressRing value={weekProgress} size={112} stroke={8} gradientId={gradientId} />
                      <div className="absolute flex flex-col items-center"><span className="font-display text-2xl font-semibold">{Math.round(weekProgress)}%</span><span className="text-xs text-muted-foreground">this week</span></div>
                    </div>
                  </div>
                  <div className="mt-4 flex justify-between gap-1">
                    {WEEK_DAYS.map((d, dayIdx) => {
                      const date = new Date(); date.setDate(date.getDate() - currentDayIdx + dayIdx);
                      const dateStr = date.toISOString().slice(0, 10);
                      const done = habit.completed_dates?.includes(dateStr);
                      const isToday = dayIdx === currentDayIdx;
                      return (
                        <button key={dayIdx} onClick={() => toggleHabit(habit.id, dateStr)} className={cn('flex h-8 w-8 flex-col items-center justify-center rounded-lg border text-xs transition-all', done ? cn('border-transparent bg-gradient-to-br text-white', habit.color) : 'border-border text-muted-foreground hover:border-primary/50', isToday && !done && 'ring-1 ring-primary/40')}>
                          {done ? <Check className="h-3.5 w-3.5" /> : d}
                        </button>
                      );
                    })}
                  </div>
                  <button onClick={() => toggleHabit(habit.id, today)} className={cn('mt-4 flex w-full items-center justify-center gap-2 rounded-lg border py-2.5 text-sm font-medium transition-all', doneToday ? 'border-primary/30 bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:border-primary/50 hover:text-foreground')}>
                    <Check className="h-4 w-4" />{doneToday ? 'Completed today' : 'Mark as done'}
                  </button>
                </div>
              </Card>
            </MotionCard>
          );
        })}
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="border-border/60 bg-card/80 backdrop-blur-xl">
          <DialogHeader><DialogTitle>New Habit</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Morning meditation" autoFocus /></div>
            <div className="space-y-2"><Label>Icon</Label><div className="grid grid-cols-6 gap-2">{ICON_KEYS.map((key) => { const Icon = ICONS[key]; return (<button key={key} onClick={() => setForm({ ...form, icon: key })} className={cn('flex h-10 w-10 items-center justify-center rounded-lg border transition-all', form.icon === key ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-accent/5')}><Icon className="h-4 w-4" /></button>); })}</div></div>
            <div className="space-y-2"><Label>Color</Label><div className="flex gap-2">{HABIT_COLORS.map((c, i) => (<button key={i} onClick={() => setForm({ ...form, color: c })} className={cn('h-9 w-9 rounded-lg bg-gradient-to-br transition-all', c, form.color === c ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : 'opacity-70 hover:opacity-100')} />))}</div></div>
            <div className="space-y-2"><Label>Weekly goal (days)</Label><Input type="number" min={1} max={7} value={form.goal_per_week} onChange={(e) => setForm({ ...form, goal_per_week: Number(e.target.value) })} /></div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={handleAdd}>Create Habit</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
