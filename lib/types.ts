export type Priority = 'low' | 'medium' | 'high';
export type TaskStatus = 'todo' | 'in_progress' | 'done';

export interface Task {
  id: string;
  title: string;
  description: string | null;
  priority: Priority;
  status: TaskStatus;
  due_date: string | null;
  category: string;
  position: number;
  created_at: string;
  updated_at: string;
}

export interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
  streak: number;
  best_streak: number;
  goal_per_week: number;
  frequency: 'daily' | 'weekly' | 'monthly';
  completed_dates: string[];
  created_at: string;
}

export interface Note {
  id: string;
  title: string;
  content: string;
  folder: string;
  color: string;
  pinned: boolean;
  ai_summary: string | null;
  created_at: string;
  updated_at: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description: string | null;
  day: number;
  start_hour: number;
  duration: number;
  color: string;
  is_ai_suggested: boolean;
  created_at: string;
}

export interface Conversation {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  role: 'user' | 'assistant';
  content: string;
  actions: AIAction[];
  created_at: string;
}

export interface AIAction {
  label: string;
  action: string;
  data?: Record<string, unknown>;
}

export interface Profile {
  id: string;
  name: string;
  email: string;
  bio: string;
  avatar: string;
  theme: string;
  created_at: string;
}

export interface ActivityLog {
  id: string;
  type: string;
  title: string;
  description: string | null;
  created_at: string;
}

export const PRIORITY_CONFIG: Record<
  Priority,
  { label: string; color: string; bg: string; dot: string; border: string }
> = {
  high: {
    label: 'High',
    color: 'text-rose-400',
    bg: 'bg-rose-500/10',
    dot: 'bg-rose-500',
    border: 'border-rose-500/30',
  },
  medium: {
    label: 'Medium',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    dot: 'bg-amber-500',
    border: 'border-amber-500/30',
  },
  low: {
    label: 'Low',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    dot: 'bg-emerald-500',
    border: 'border-emerald-500/30',
  },
};

export const STATUS_CONFIG: Record<
  TaskStatus,
  { label: string; color: string; bg: string }
> = {
  todo: { label: 'To Do', color: 'text-slate-400', bg: 'bg-slate-500/10' },
  in_progress: { label: 'In Progress', color: 'text-blue-400', bg: 'bg-blue-500/10' },
  done: { label: 'Done', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
};

export const HABIT_COLORS = [
  'from-cyan-500 to-blue-500',
  'from-emerald-500 to-teal-500',
  'from-amber-500 to-orange-500',
  'from-rose-500 to-pink-500',
  'from-violet-500 to-indigo-500',
  'from-sky-500 to-cyan-500',
];

export const NOTE_COLORS = [
  'bg-cyan-500/5 border-cyan-500/20',
  'bg-emerald-500/5 border-emerald-500/20',
  'bg-amber-500/5 border-amber-500/20',
  'bg-rose-500/5 border-rose-500/20',
  'bg-violet-500/5 border-violet-500/20',
  'bg-sky-500/5 border-sky-500/20',
];

export const EVENT_COLORS = [
  'bg-cyan-500/20 border-cyan-500/40 text-cyan-100',
  'bg-emerald-500/20 border-emerald-500/40 text-emerald-100',
  'bg-amber-500/20 border-amber-500/40 text-amber-100',
  'bg-rose-500/20 border-rose-500/40 text-rose-100',
  'bg-violet-500/20 border-violet-500/40 text-violet-100',
];

export const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
export const DAY_LABELS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function uid() {
  return crypto.randomUUID();
}

export function todayKey() {
  return new Date().toISOString().slice(0, 10);
}

export function formatTime(hour: number) {
  const period = hour >= 12 ? 'PM' : 'AM';
  const display = hour % 12 === 0 ? 12 : hour % 12;
  return `${display}:00 ${period}`;
}

export function formatDate(dateStr: string | null) {
  if (!dateStr) return 'No due date';
  const date = new Date(dateStr + 'T00:00:00');
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const diff = Math.round((date.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diff === 0) return 'Today';
  if (diff === 1) return 'Tomorrow';
  if (diff === -1) return 'Yesterday';
  if (diff < 0) return `${Math.abs(diff)}d overdue`;
  if (diff < 7) return `In ${diff}d`;
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
