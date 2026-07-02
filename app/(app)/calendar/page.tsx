'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import {
  Plus, Clock, Bell, Trash2, X, ChevronLeft, ChevronRight,
  Calendar as CalendarIcon, Sparkles,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useRealtime } from '@/lib/hooks';
import { type CalendarEvent, DAYS, DAY_LABELS, formatTime, EVENT_COLORS } from '@/lib/types';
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

const HOURS = Array.from({ length: 12 }, (_, i) => i + 8);

type ViewMode = 'week' | 'month';

export default function CalendarPage() {
  const { data: events } = useRealtime<CalendarEvent>('events', { order: { column: 'start_hour', ascending: true } });
  const [viewMode, setViewMode] = React.useState<ViewMode>('week');
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [form, setForm] = React.useState({
    title: '', description: '', day: 0, start_hour: 9, duration: 1, color: EVENT_COLORS[0], is_ai_suggested: false,
  });

  const currentDay = (new Date().getDay() + 6) % 7;

  const handleAdd = async () => {
    if (!form.title.trim()) { toast.error('Event title is required'); return; }
    await supabase.from('events').insert({
      title: form.title.trim(), description: form.description,
      day: form.day, start_hour: form.start_hour, duration: form.duration,
      color: form.color, is_ai_suggested: form.is_ai_suggested,
    });
    toast.success('Event added');
    setDialogOpen(false);
    setForm({ title: '', description: '', day: 0, start_hour: 9, duration: 1, color: EVENT_COLORS[0], is_ai_suggested: false });
  };

  const upcoming = [...events].filter((e) => e.day >= currentDay).sort((a, b) => a.day - b.day || a.start_hour - b.start_hour).slice(0, 5);

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 lg:p-8">
      <PageHeader title="Calendar" description="Your week at a glance.">
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-border/50 bg-card/50 p-0.5">
            <button onClick={() => setViewMode('week')} className={cn('rounded-md px-3 py-1.5 text-xs font-medium transition-all', viewMode === 'week' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground')}>Week</button>
            <button onClick={() => setViewMode('month')} className={cn('rounded-md px-3 py-1.5 text-xs font-medium transition-all', viewMode === 'month' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground')}>Month</button>
          </div>
          <Button onClick={() => setDialogOpen(true)} className="glow-sm"><Plus className="mr-1.5 h-4 w-4" /> New Event</Button>
        </div>
      </PageHeader>

      {viewMode === 'week' ? (
        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
          <Card className="overflow-hidden glass-card">
            <div className="grid grid-cols-[60px_repeat(7,1fr)] border-b border-border/50">
              <div className="border-r border-border/50" />
              {DAYS.map((day, i) => (
                <div key={day} className={cn('border-r border-border/50 p-2 text-center last:border-r-0', i === currentDay && 'bg-primary/5')}>
                  <p className="text-xs font-medium text-muted-foreground">{day}</p>
                  <p className={cn('mt-0.5 font-display text-lg font-semibold', i === currentDay && 'text-primary')}>
                    {new Date(Date.now() - currentDay * 86400000 + i * 86400000).getDate()}
                  </p>
                </div>
              ))}
            </div>
            <div className="max-h-[600px] overflow-y-auto">
              {HOURS.map((hour) => (
                <div key={hour} className="grid min-h-[64px] grid-cols-[60px_repeat(7,1fr)] border-b border-border/40">
                  <div className="border-r border-border/50 p-2 text-right"><span className="text-xs text-muted-foreground">{formatTime(hour)}</span></div>
                  {DAYS.map((_, dayIdx) => {
                    const dayEvents = events.filter((e) => e.day === dayIdx && e.start_hour === hour);
                    return (
                      <div key={dayIdx} className={cn('group relative border-r border-border/40 p-1 last:border-r-0', dayIdx === currentDay && 'bg-primary/[0.02]')}>
                        {dayEvents.map((event) => (
                          <div key={event.id} className={cn('group/event relative rounded-md border p-1.5 text-xs transition-all hover:z-10 hover:shadow-lg', event.color)} style={{ minHeight: `${event.duration * 56 - 4}px` }}>
                            <p className="truncate font-medium">{event.title}</p>
                            <p className="opacity-70">{formatTime(event.start_hour)}</p>
                            {event.is_ai_suggested && <Sparkles className="absolute right-1 top-1 h-2.5 w-2.5" />}
                            <button onClick={async () => { await supabase.from('events').delete().eq('id', event.id); toast.success('Event removed'); }} className="absolute right-1 top-1 rounded p-0.5 opacity-0 transition-opacity group-hover/event:opacity-100"><X className="h-3 w-3" /></button>
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>
          </Card>

          <div className="space-y-4">
            <Card className="glass-card p-5">
              <div className="mb-4 flex items-center gap-2">
                <Bell className="h-4 w-4 text-primary" />
                <h2 className="font-display text-sm font-semibold">Upcoming</h2>
              </div>
              <div className="space-y-3">
                {upcoming.length === 0 && <p className="py-6 text-center text-sm text-muted-foreground">No upcoming events.</p>}
                {upcoming.map((event) => (
                  <div key={event.id} className="group flex items-center gap-3 rounded-lg border border-border/40 bg-background/30 p-3">
                    <div className={cn('h-10 w-1 rounded-full', event.color.split(' ')[0].replace('/20', '/60'))} />
                    <div className="flex-1">
                      <p className="text-sm font-medium">{event.title}</p>
                      <div className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />{DAY_LABELS[event.day].slice(0, 3)} · {formatTime(event.start_hour)}
                      </div>
                    </div>
                    <button onClick={async () => { await supabase.from('events').delete().eq('id', event.id); toast.success('Event removed'); }} className="rounded-md p-1.5 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"><Trash2 className="h-3.5 w-3.5" /></button>
                  </div>
                ))}
              </div>
            </Card>
            <Card className="glass-card bg-gradient-to-br from-primary/5 to-cyan-500/5 p-5">
              <p className="text-sm text-muted-foreground">This week</p>
              <p className="mt-1 font-display text-3xl font-semibold">{events.length}</p>
              <p className="text-xs text-muted-foreground">events scheduled</p>
              <p className="mt-3 text-xs text-muted-foreground">{events.reduce((sum, e) => sum + e.duration, 0)} hours total</p>
            </Card>
          </div>
        </div>
      ) : (
        <MonthView events={events} currentDay={currentDay} />
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="border-border/60 bg-card/80 backdrop-blur-xl">
          <DialogHeader><DialogTitle>New Event</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Event name" autoFocus /></div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Day</Label><div className="grid grid-cols-4 gap-1">{DAYS.map((d, i) => (<button key={d} onClick={() => setForm({ ...form, day: i })} className={cn('rounded-md border px-1 py-1.5 text-xs font-medium transition-all', form.day === i ? 'border-primary bg-primary/10 text-primary' : 'border-border text-muted-foreground hover:bg-accent/5')}>{d.slice(0, 2)}</button>))}</div></div>
              <div className="space-y-2"><Label>Start time</Label><select value={form.start_hour} onChange={(e) => setForm({ ...form, start_hour: Number(e.target.value) })} className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm">{HOURS.map((h) => (<option key={h} value={h}>{formatTime(h)}</option>))}</select></div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2"><Label>Duration (hours)</Label><Input type="number" min={1} max={8} value={form.duration} onChange={(e) => setForm({ ...form, duration: Number(e.target.value) })} /></div>
              <div className="space-y-2"><Label>Color</Label><div className="flex gap-1.5">{EVENT_COLORS.map((c, i) => (<button key={i} onClick={() => setForm({ ...form, color: c })} className={cn('h-9 w-9 rounded-lg border-2 transition-all', c, form.color === c ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : '')} />))}</div></div>
            </div>
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={handleAdd}>Add Event</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function MonthView({ events, currentDay }: { events: CalendarEvent[]; currentDay: number }) {
  const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
  const firstDay = (new Date(new Date().getFullYear(), new Date().getMonth(), 1).getDay() + 6) % 7;
  const weeks = Math.ceil((daysInMonth + firstDay) / 7);

  return (
    <Card className="glass-card overflow-hidden p-6">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-display text-lg font-semibold">{new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</h2>
        <div className="flex gap-1">
          <button className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent/5"><ChevronLeft className="h-4 w-4" /></button>
          <button className="rounded-lg p-1.5 text-muted-foreground hover:bg-accent/5"><ChevronRight className="h-4 w-4" /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-1">
        {DAYS.map((d) => (<div key={d} className="py-2 text-center text-xs font-medium text-muted-foreground">{d}</div>))}
        {Array.from({ length: firstDay }).map((_, i) => (<div key={`empty-${i}`} className="aspect-square" />))}
        {Array.from({ length: daysInMonth }).map((_, i) => {
          const day = i + 1;
          const dayEvents = events.filter((e) => {
            const eventDate = new Date(Date.now() - currentDay * 86400000 + e.day * 86400000);
            return eventDate.getDate() === day && eventDate.getMonth() === new Date().getMonth();
          });
          return (
            <div key={day} className={cn('aspect-square rounded-lg border border-border/30 p-1.5 transition-all hover:bg-accent/5', day === new Date().getDate() && 'border-primary/40 bg-primary/5')}>
              <span className={cn('text-xs font-medium', day === new Date().getDate() && 'text-primary')}>{day}</span>
              <div className="mt-1 space-y-0.5">
                {dayEvents.slice(0, 3).map((e) => (
                  <div key={e.id} className={cn('h-1.5 rounded-full', e.color.split(' ')[0].replace('/20', ''))} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
