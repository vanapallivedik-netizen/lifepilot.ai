'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp, CheckSquare, Flame, Calendar, Target,
  ArrowUp, ArrowDown, Brain, Lightbulb,
} from 'lucide-react';
import { useRealtime } from '@/lib/hooks';
import { type Task, type Habit, type CalendarEvent } from '@/lib/types';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/page-header';
import { Card } from '@/components/ui/card';
import { MotionCard, StaggerContainer, StaggerItem } from '@/components/motion';

export default function InsightsPage() {
  const { data: tasks } = useRealtime<Task>('tasks');
  const { data: habits } = useRealtime<Habit>('habits');
  const { data: events } = useRealtime<CalendarEvent>('events');

  const totalTasks = tasks.length;
  const completedTasks = tasks.filter((t) => t.status === 'done').length;
  const completionRate = totalTasks ? Math.round((completedTasks / totalTasks) * 100) : 0;

  const highPriorityDone = tasks.filter((t) => t.priority === 'high' && t.status === 'done').length;
  const highPriorityTotal = tasks.filter((t) => t.priority === 'high').length;
  const highRate = highPriorityTotal ? Math.round((highPriorityDone / highPriorityTotal) * 100) : 0;

  const totalHabits = habits.length;
  const activeStreaks = habits.filter((h) => h.streak > 0).length;
  const avgStreak = totalHabits ? Math.round(habits.reduce((s, h) => s + h.streak, 0) / totalHabits) : 0;

  const totalEvents = events.length;
  const aiEvents = events.filter((e) => e.is_ai_suggested).length;

  const weeklyData = [
    { day: 'Mon', tasks: 3, habits: 2, events: 2 },
    { day: 'Tue', tasks: 5, habits: 3, events: 1 },
    { day: 'Wed', tasks: 4, habits: 2, events: 3 },
    { day: 'Thu', tasks: 6, habits: 4, events: 2 },
    { day: 'Fri', tasks: 2, habits: 3, events: 1 },
    { day: 'Sat', tasks: 1, habits: 4, events: 1 },
    { day: 'Sun', tasks: 2, habits: 3, events: 0 },
  ];

  const maxVal = Math.max(...weeklyData.map((d) => d.tasks + d.habits + d.events));

  const aiRecommendations = [
    { icon: Brain, title: 'Focus Block Recommendation', text: 'Your most productive hours are 9-11am. Consider scheduling deep work during this window.', type: 'productivity' },
    { icon: Lightbulb, title: 'Habit Stack Opportunity', text: 'You consistently complete "Morning workout" before 8am. Stack "Meditate" right after to build a powerful routine.', type: 'habit' },
    { icon: Target, title: 'Task Priority Alert', text: '3 high-priority tasks have been in "To Do" for over 3 days. Consider breaking them into smaller steps.', type: 'task' },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 lg:p-8">
      <PageHeader title="Insights" description="AI-powered analysis of your productivity." />

      <StaggerContainer className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StaggerItem>
          <Card className="glass-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Task Completion</span>
              <CheckSquare className="h-4 w-4 text-cyan-400" />
            </div>
            <p className="mt-3 font-display text-3xl font-semibold">{completionRate}%</p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <motion.div initial={{ width: 0 }} animate={{ width: `${completionRate}%` }} transition={{ duration: 1, delay: 0.2 }} className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-blue-500" />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{completedTasks}/{totalTasks} tasks done</p>
          </Card>
        </StaggerItem>
        <StaggerItem>
          <Card className="glass-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">High Priority</span>
              <Target className="h-4 w-4 text-rose-400" />
            </div>
            <p className="mt-3 font-display text-3xl font-semibold">{highRate}%</p>
            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-muted">
              <motion.div initial={{ width: 0 }} animate={{ width: `${highRate}%` }} transition={{ duration: 1, delay: 0.3 }} className="h-full rounded-full bg-gradient-to-r from-rose-400 to-pink-500" />
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{highPriorityDone}/{highPriorityTotal} high priority</p>
          </Card>
        </StaggerItem>
        <StaggerItem>
          <Card className="glass-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Active Streaks</span>
              <Flame className="h-4 w-4 text-amber-400" />
            </div>
            <p className="mt-3 font-display text-3xl font-semibold">{activeStreaks}</p>
            <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
              <ArrowUp className="h-3 w-3 text-emerald-400" />
              <span>Avg {avgStreak} days</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">of {totalHabits} habits</p>
          </Card>
        </StaggerItem>
        <StaggerItem>
          <Card className="glass-card p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Events Scheduled</span>
              <Calendar className="h-4 w-4 text-violet-400" />
            </div>
            <p className="mt-3 font-display text-3xl font-semibold">{totalEvents}</p>
            <div className="mt-2 flex items-center gap-1 text-xs text-muted-foreground">
              <span>{aiEvents} AI-suggested</span>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">{events.reduce((s, e) => s + e.duration, 0)}h total time</p>
          </Card>
        </StaggerItem>
      </StaggerContainer>

      {/* Weekly Chart */}
      <MotionCard delay={0.2}>
        <Card className="glass-card p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">Weekly Activity</h2>
            <div className="flex gap-4 text-xs">
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-cyan-400" />Tasks</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-400" />Habits</span>
              <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-violet-400" />Events</span>
            </div>
          </div>
          <div className="flex items-end justify-between gap-2">
            {weeklyData.map((d, i) => {
              const taskH = (d.tasks / maxVal) * 100;
              const habitH = (d.habits / maxVal) * 100;
              const eventH = (d.events / maxVal) * 100;
              return (
                <div key={d.day} className="flex flex-1 flex-col items-center gap-2">
                  <div className="relative flex w-full items-end justify-center gap-[2px]" style={{ height: '160px' }}>
                    <motion.div initial={{ height: 0 }} animate={{ height: `${taskH}%` }} transition={{ duration: 0.6, delay: i * 0.05 }} className="w-3 rounded-t-md bg-cyan-400/80" />
                    <motion.div initial={{ height: 0 }} animate={{ height: `${habitH}%` }} transition={{ duration: 0.6, delay: i * 0.05 + 0.05 }} className="w-3 rounded-t-md bg-emerald-400/80" />
                    <motion.div initial={{ height: 0 }} animate={{ height: `${eventH}%` }} transition={{ duration: 0.6, delay: i * 0.05 + 0.1 }} className="w-3 rounded-t-md bg-violet-400/80" />
                  </div>
                  <span className="text-[10px] text-muted-foreground">{d.day}</span>
                </div>
              );
            })}
          </div>
        </Card>
      </MotionCard>

      {/* AI Recommendations */}
      <MotionCard delay={0.3}>
        <Card className="glass-card relative overflow-hidden p-6">
          <div className="absolute right-0 top-0 h-40 w-40 rounded-full bg-primary/5 blur-3xl" />
          <div className="relative">
            <div className="mb-4 flex items-center gap-2">
              <Brain className="h-5 w-5 text-primary" />
              <h2 className="font-display text-lg font-semibold">AI Recommendations</h2>
            </div>
            <div className="space-y-3">
              {aiRecommendations.map((rec, i) => {
                const Icon = rec.icon;
                return (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.4 + i * 0.1 }}
                    className="flex items-start gap-3 rounded-xl border border-border/40 bg-background/30 p-4 transition-all hover:border-border hover:bg-background/50"
                  >
                    <div className={cn(
                      'flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                      rec.type === 'productivity' ? 'bg-cyan-500/10 text-cyan-400' :
                      rec.type === 'habit' ? 'bg-emerald-500/10 text-emerald-400' :
                      'bg-rose-500/10 text-rose-400'
                    )}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold">{rec.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">{rec.text}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </Card>
      </MotionCard>
    </div>
  );
}
