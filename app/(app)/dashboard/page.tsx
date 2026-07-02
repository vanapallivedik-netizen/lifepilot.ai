'use client';

import * as React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Sparkles, CheckSquare, Calendar, StickyNote, Repeat,
  Brain, ArrowRight, Flame, TrendingUp, Clock, Zap,
  Check, ChevronRight, Lightbulb, Target, BookOpen,
  type LucideIcon,
} from 'lucide-react';
import { useRealtime } from '@/lib/hooks';
import {
  type Task, type Habit, type Note, type CalendarEvent, type Profile,
  PRIORITY_CONFIG, STATUS_CONFIG, DAY_LABELS, formatTime, formatDate, todayKey,
} from '@/lib/types';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/card';
import { MotionCard, StaggerContainer, StaggerItem } from '@/components/motion';

export default function DashboardPage() {
  const { data: tasks } = useRealtime<Task>('tasks', { order: { column: 'position', ascending: true } });
  const { data: habits } = useRealtime<Habit>('habits');
  const { data: notes } = useRealtime<Note>('notes', { order: { column: 'updated_at', ascending: false } });
  const { data: events } = useRealtime<CalendarEvent>('events', { order: { column: 'start_hour', ascending: true } });
  const { data: profiles } = useRealtime<Profile>('profiles');
  const profile = profiles[0];

  const today = todayKey();
  const currentDayIdx = (new Date().getDay() + 6) % 7;

  const todaysTasks = tasks.filter((t) => t.status !== 'done' && (t.due_date === today || !t.due_date));
  const completedToday = tasks.filter((t) => t.status === 'done').length;
  const totalTasks = tasks.length;
  const taskCompletionRate = totalTasks ? Math.round((completedToday / totalTasks) * 100) : 0;

  const habitsDoneToday = habits.filter((h) => h.completed_dates?.includes(today)).length;
  const habitRate = habits.length ? Math.round((habitsDoneToday / habits.length) * 100) : 0;

  const upcomingEvents = events
    .filter((e) => e.day >= currentDayIdx)
    .sort((a, b) => a.day - b.day || a.start_hour - b.start_hour)
    .slice(0, 4);

  const recentNotes = notes.slice(0, 3);

  const productivityScore = Math.round((taskCompletionRate * 0.4 + habitRate * 0.4 + Math.min(upcomingEvents.length * 10, 20)));

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 18) return 'Good afternoon';
    return 'Good evening';
  })();

  const aiSuggestions = generateAISuggestions(tasks, habits, events, currentDayIdx);

  return (
    <div className="relative min-h-screen">
      {/* Ambient background */}
      <div className="pointer-events-none fixed inset-0 overflow-hidden">
        <div className="absolute left-1/4 top-0 h-[400px] w-[500px] -translate-x-1/2 rounded-full bg-primary/5 blur-[120px]" />
        <div className="absolute right-0 top-1/3 h-[300px] w-[300px] rounded-full bg-cyan-500/5 blur-[100px]" />
      </div>

      <div className="relative mx-auto max-w-7xl space-y-6 p-4 lg:p-8">
        {/* Greeting header */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex flex-col gap-1"
        >
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-primary">{greeting}</span>
            <span className="text-sm text-muted-foreground">{profile?.name || 'there'}</span>
          </div>
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
            Here&apos;s your day at a glance.
          </h1>
        </motion.div>

        {/* Top row: Productivity score + quick stats */}
        <StaggerContainer className="grid gap-4 lg:grid-cols-4">
          {/* Productivity Score - hero card */}
          <StaggerItem className="lg:col-span-2">
            <Card className="relative h-full overflow-hidden border-border/50 bg-gradient-to-br from-primary/8 via-card/40 to-cyan-500/5 p-6 backdrop-blur-xl">
              <div className="absolute right-0 top-0 h-48 w-48 rounded-full bg-primary/10 blur-3xl" />
              <div className="relative flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-cyan-400 shadow-lg shadow-primary/20">
                      <TrendingUp className="h-4 w-4 text-white" />
                    </div>
                    <span className="text-sm font-medium text-muted-foreground">Productivity Score</span>
                  </div>
                  <div className="mt-4 flex items-baseline gap-2">
                    <span className="font-display text-5xl font-semibold tracking-tight">{productivityScore}</span>
                    <span className="text-lg text-muted-foreground">/ 100</span>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {productivityScore >= 80 ? 'Excellent pace today' : productivityScore >= 50 ? 'On track — keep going' : 'Let&apos;s pick up the pace'}
                  </p>
                </div>
                <ProductivityRing value={productivityScore} />
              </div>
              <div className="relative mt-5 grid grid-cols-3 gap-3">
                <StatPill icon={CheckSquare} label="Tasks" value={`${completedToday}/${totalTasks}`} color="text-cyan-400" />
                <StatPill icon={Repeat} label="Habits" value={`${habitsDoneToday}/${habits.length}`} color="text-emerald-400" />
                <StatPill icon={Calendar} label="Events" value={`${upcomingEvents.length}`} color="text-amber-400" />
              </div>
            </Card>
          </StaggerItem>

          <StaggerItem>
            <Card className="h-full border-border/50 bg-card/40 p-5 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Tasks Done</span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-cyan-500/10">
                  <CheckSquare className="h-4 w-4 text-cyan-400" />
                </div>
              </div>
              <p className="mt-3 font-display text-3xl font-semibold">{taskCompletionRate}%</p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${taskCompletionRate}%` }}
                  transition={{ duration: 1, delay: 0.3 }}
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500"
                />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{completedToday} of {totalTasks} completed</p>
            </Card>
          </StaggerItem>

          <StaggerItem>
            <Card className="h-full border-border/50 bg-card/40 p-5 backdrop-blur-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-muted-foreground">Habit Rate</span>
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10">
                  <Flame className="h-4 w-4 text-emerald-400" />
                </div>
              </div>
              <p className="mt-3 font-display text-3xl font-semibold">{habitRate}%</p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${habitRate}%` }}
                  transition={{ duration: 1, delay: 0.4 }}
                  className="h-full rounded-full bg-gradient-to-r from-emerald-400 to-teal-500"
                />
              </div>
              <p className="mt-2 text-xs text-muted-foreground">{habitsDoneToday} of {habits.length} today</p>
            </Card>
          </StaggerItem>
        </StaggerContainer>

        {/* Main grid: Today's tasks + AI suggestions */}
        <div className="grid gap-4 lg:grid-cols-3">
          {/* Today's Tasks */}
          <MotionCard delay={0.1} className="lg:col-span-2">
            <Card className="h-full border-border/50 bg-card/40 p-6 backdrop-blur-xl">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckSquare className="h-4 w-4 text-primary" />
                  <h2 className="font-display text-base font-semibold">Today&apos;s Tasks</h2>
                </div>
                <Link href="/tasks" className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground">
                  View all <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
              <div className="space-y-2">
                {todaysTasks.length === 0 && (
                  <div className="flex flex-col items-center justify-center py-10 text-center">
                    <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-500/10">
                      <Check className="h-6 w-6 text-emerald-400" />
                    </div>
                    <p className="text-sm font-medium">All caught up!</p>
                    <p className="text-xs text-muted-foreground">No pending tasks for today.</p>
                  </div>
                )}
                {todaysTasks.slice(0, 5).map((task, i) => {
                  const cfg = PRIORITY_CONFIG[task.priority];
                  return (
                    <motion.div
                      key={task.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.15 + i * 0.05 }}
                      className="group flex items-center gap-3 rounded-xl border border-border/40 bg-background/30 p-3 transition-all hover:border-border hover:bg-background/50"
                    >
                      <div className={cn('h-2 w-2 shrink-0 rounded-full', cfg.dot)} />
                      <div className="flex-1">
                        <p className="text-sm font-medium">{task.title}</p>
                        <div className="mt-0.5 flex items-center gap-2">
                          <span className={cn('text-[10px] font-medium', cfg.color)}>{cfg.label}</span>
                          {task.due_date && (
                            <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                              <Clock className="h-2.5 w-2.5" />{formatDate(task.due_date)}
                            </span>
                          )}
                        </div>
                      </div>
                      <span className={cn('rounded-md px-2 py-0.5 text-[10px] font-medium', STATUS_CONFIG[task.status].bg, STATUS_CONFIG[task.status].color)}>
                        {STATUS_CONFIG[task.status].label}
                      </span>
                    </motion.div>
                  );
                })}
              </div>
            </Card>
          </MotionCard>

          {/* AI Suggestions */}
          <MotionCard delay={0.15}>
            <Card className="relative h-full overflow-hidden border-primary/30 bg-gradient-to-br from-primary/8 to-cyan-500/5 p-6 backdrop-blur-xl">
              <div className="absolute right-0 top-0 h-32 w-32 rounded-full bg-primary/10 blur-3xl" />
              <div className="relative">
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-cyan-400 shadow-lg shadow-primary/20">
                      <Brain className="h-3.5 w-3.5 text-white" />
                    </div>
                    <h2 className="font-display text-base font-semibold">AI Suggestions</h2>
                  </div>
                  <Link href="/chat" className="flex items-center gap-1 text-xs text-primary transition-opacity hover:opacity-80">
                    Ask <ChevronRight className="h-3 w-3" />
                  </Link>
                </div>
                <div className="space-y-3">
                  {aiSuggestions.length === 0 && (
                    <p className="py-6 text-center text-sm text-muted-foreground">No suggestions right now.</p>
                  )}
                  {aiSuggestions.slice(0, 3).map((s, i) => {
                    const Icon = s.icon;
                    return (
                      <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.3 + i * 0.1 }}
                        className="rounded-xl border border-border/40 bg-background/40 p-3.5 transition-all hover:border-border hover:bg-background/60"
                      >
                        <div className="flex items-start gap-2.5">
                          <div className={cn('flex h-7 w-7 shrink-0 items-center justify-center rounded-lg', s.bg)}>
                            <Icon className={cn('h-3.5 w-3.5', s.color)} />
                          </div>
                          <div>
                            <p className="text-xs font-semibold">{s.title}</p>
                            <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">{s.text}</p>
                          </div>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </Card>
          </MotionCard>
        </div>

        {/* Bottom row: Upcoming events + Habit streaks + Recent notes */}
        <div className="grid gap-4 lg:grid-cols-3">
          {/* Upcoming Events */}
          <MotionCard delay={0.2}>
            <Card className="h-full border-border/50 bg-card/40 p-6 backdrop-blur-xl">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  <h2 className="font-display text-base font-semibold">Upcoming Events</h2>
                </div>
                <Link href="/calendar" className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground">
                  Calendar <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
              <div className="space-y-3">
                {upcomingEvents.length === 0 && (
                  <p className="py-8 text-center text-sm text-muted-foreground">No upcoming events.</p>
                )}
                {upcomingEvents.map((event, i) => (
                  <motion.div
                    key={event.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.25 + i * 0.05 }}
                    className="group flex items-center gap-3 rounded-xl border border-border/40 bg-background/30 p-3 transition-all hover:border-border hover:bg-background/50"
                  >
                    <div className="flex h-10 w-10 shrink-0 flex-col items-center justify-center rounded-lg bg-primary/8">
                      <span className="text-[10px] font-medium text-primary">{DAY_LABELS[event.day].slice(0, 3)}</span>
                      <span className="text-xs font-semibold">{formatTime(event.start_hour).replace(':00', '')}</span>
                    </div>
                    <div className="flex-1 overflow-hidden">
                      <p className="truncate text-sm font-medium">{event.title}</p>
                      <div className="mt-0.5 flex items-center gap-2">
                        <span className="text-[10px] text-muted-foreground">{formatTime(event.start_hour)}</span>
                        {event.is_ai_suggested && (
                          <span className="flex items-center gap-0.5 text-[10px] text-primary">
                            <Sparkles className="h-2.5 w-2.5" />AI
                          </span>
                        )}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </Card>
          </MotionCard>

          {/* Habit Streaks */}
          <MotionCard delay={0.25}>
            <Card className="h-full border-border/50 bg-card/40 p-6 backdrop-blur-xl">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Repeat className="h-4 w-4 text-primary" />
                  <h2 className="font-display text-base font-semibold">Habit Streaks</h2>
                </div>
                <Link href="/habits" className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground">
                  All habits <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
              <div className="space-y-3">
                {habits.length === 0 && (
                  <p className="py-8 text-center text-sm text-muted-foreground">No habits yet.</p>
                )}
                {habits.slice(0, 4).map((habit, i) => {
                  const doneToday = habit.completed_dates?.includes(today);
                  return (
                    <motion.div
                      key={habit.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + i * 0.05 }}
                      className="flex items-center gap-3"
                    >
                      <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br', habit.color)}>
                        {doneToday ? <Check className="h-4 w-4 text-white" /> : <Flame className="h-4 w-4 text-white" />}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{habit.name}</p>
                        <p className="text-[10px] text-muted-foreground">{habit.streak} day streak</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <Flame className={cn('h-3.5 w-3.5', habit.streak > 0 ? 'text-amber-400' : 'text-muted-foreground')} />
                        <span className="text-sm font-semibold">{habit.streak}</span>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </Card>
          </MotionCard>

          {/* Recent Notes */}
          <MotionCard delay={0.3}>
            <Card className="h-full border-border/50 bg-card/40 p-6 backdrop-blur-xl">
              <div className="mb-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <StickyNote className="h-4 w-4 text-primary" />
                  <h2 className="font-display text-base font-semibold">Recent Notes</h2>
                </div>
                <Link href="/notes" className="flex items-center gap-1 text-xs text-muted-foreground transition-colors hover:text-foreground">
                  All notes <ChevronRight className="h-3 w-3" />
                </Link>
              </div>
              <div className="space-y-3">
                {recentNotes.length === 0 && (
                  <p className="py-8 text-center text-sm text-muted-foreground">No notes yet.</p>
                )}
                {recentNotes.map((note, i) => (
                  <motion.div
                    key={note.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.35 + i * 0.05 }}
                    className={cn('rounded-xl border p-3.5 transition-all hover:shadow-md', note.color)}
                  >
                    <p className="text-sm font-medium">{note.title}</p>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{note.content || 'Empty note'}</p>
                    <p className="mt-2 text-[10px] text-muted-foreground/60">
                      {new Date(note.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                    </p>
                  </motion.div>
                ))}
              </div>
            </Card>
          </MotionCard>
        </div>

        {/* Quick actions */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="grid grid-cols-2 gap-3 sm:grid-cols-4"
        >
          {[
            { href: '/tasks', icon: CheckSquare, label: 'New Task', gradient: 'from-cyan-500 to-blue-500' },
            { href: '/calendar', icon: Calendar, label: 'Add Event', gradient: 'from-amber-500 to-orange-500' },
            { href: '/notes', icon: StickyNote, label: 'New Note', gradient: 'from-rose-500 to-pink-500' },
            { href: '/chat', icon: Sparkles, label: 'Ask AI', gradient: 'from-primary to-cyan-400' },
          ].map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.href} href={action.href}>
                <Card className="group flex items-center gap-3 border-border/50 bg-card/40 p-4 backdrop-blur-xl transition-all hover:border-border hover:bg-card/60 hover:shadow-lg">
                  <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br shadow-lg transition-transform group-hover:scale-110', action.gradient)}>
                    <Icon className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-sm font-medium">{action.label}</span>
                  <ArrowRight className="ml-auto h-4 w-4 text-muted-foreground opacity-0 transition-all group-hover:translate-x-0 group-hover:opacity-100 -translate-x-2" />
                </Card>
              </Link>
            );
          })}
        </motion.div>
      </div>
    </div>
  );
}

function ProductivityRing({ value }: { value: number }) {
  const size = 100;
  const stroke = 8;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <div className="relative flex h-[100px] w-[100px] items-center justify-center">
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="prod-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="hsl(var(--primary))" />
            <stop offset="100%" stopColor="hsl(199 89% 65%)" />
          </linearGradient>
        </defs>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth={stroke} opacity={0.3} />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#prod-gradient)"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.2, delay: 0.3, ease: 'easeOut' }}
        />
      </svg>
      <div className="absolute flex flex-col items-center">
        <Zap className="h-5 w-5 text-primary" />
      </div>
    </div>
  );
}

function StatPill({ icon: Icon, label, value, color }: { icon: LucideIcon; label: string; value: string; color: string }) {
  return (
    <div className="flex items-center gap-2 rounded-lg border border-border/40 bg-background/30 px-3 py-2">
      <Icon className={cn('h-3.5 w-3.5', color)} />
      <div>
        <p className="text-[10px] text-muted-foreground">{label}</p>
        <p className="text-xs font-semibold">{value}</p>
      </div>
    </div>
  );
}

function generateAISuggestions(
  tasks: Task[],
  habits: Habit[],
  events: CalendarEvent[],
  currentDayIdx: number,
): { icon: LucideIcon; title: string; text: string; bg: string; color: string }[] {
  const suggestions: { icon: LucideIcon; title: string; text: string; bg: string; color: string }[] = [];
  const highPriorityPending = tasks.filter((t) => t.priority === 'high' && t.status !== 'done');

  if (highPriorityPending.length > 0) {
    suggestions.push({
      icon: Target,
      title: 'Focus on high priority',
      text: `You have ${highPriorityPending.length} high-priority task${highPriorityPending.length > 1 ? 's' : ''} pending. Start with "${highPriorityPending[0].title}".`,
      bg: 'bg-rose-500/10',
      color: 'text-rose-400',
    });
  }

  const todayEvents = events.filter((e) => e.day === currentDayIdx);
  if (todayEvents.length > 2) {
    suggestions.push({
      icon: Clock,
      title: 'Busy day ahead',
      text: `You have ${todayEvents.length} events today. I can block focus time between them.`,
      bg: 'bg-amber-500/10',
      color: 'text-amber-400',
    });
  }

  const lowStreakHabits = habits.filter((h) => h.streak < 3);
  if (lowStreakHabits.length > 0) {
    suggestions.push({
      icon: Flame,
      title: 'Build your streaks',
      text: `"${lowStreakHabits[0].name}" is at ${lowStreakHabits[0].streak} days. Complete it today to keep momentum.`,
      bg: 'bg-emerald-500/10',
      color: 'text-emerald-400',
    });
  }

  if (suggestions.length < 3) {
    suggestions.push({
      icon: Lightbulb,
      title: 'Plan your week',
      text: 'Ask me to plan your week and I\'ll create tasks, block time, and set reminders automatically.',
      bg: 'bg-primary/10',
      color: 'text-primary',
    });
  }

  return suggestions;
}
