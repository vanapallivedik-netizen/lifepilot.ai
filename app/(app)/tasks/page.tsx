'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Check, Trash2, Pencil, X, Calendar as CalendarIcon,
  Flag, ListChecks, LayoutGrid, List, GripVertical,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useRealtime } from '@/lib/hooks';
import { type Task, type Priority, PRIORITY_CONFIG, STATUS_CONFIG, formatDate } from '@/lib/types';
import { cn } from '@/lib/utils';
import { PageHeader } from '@/components/page-header';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

type ViewMode = 'kanban' | 'list';
type FilterStatus = 'all' | 'todo' | 'in_progress' | 'done';

export default function TasksPage() {
  const { data: tasks, loading } = useRealtime<Task>('tasks', { order: { column: 'position', ascending: true } });
  const [viewMode, setViewMode] = React.useState<ViewMode>('kanban');
  const [filter, setFilter] = React.useState<FilterStatus>('all');
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Task | null>(null);
  const [form, setForm] = React.useState({
    title: '', description: '', priority: 'medium' as Priority, due_date: '', category: 'personal',
  });

  const openNew = () => {
    setEditing(null);
    setForm({ title: '', description: '', priority: 'medium', due_date: '', category: 'personal' });
    setDialogOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditing(task);
    setForm({
      title: task.title, description: task.description || '',
      priority: task.priority, due_date: task.due_date || '', category: task.category,
    });
    setDialogOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) { toast.error('Task title is required'); return; }
    if (editing) {
      await supabase.from('tasks').update({
        title: form.title.trim(), description: form.description.trim() || null,
        priority: form.priority, due_date: form.due_date || null, category: form.category,
      }).eq('id', editing.id);
      toast.success('Task updated');
    } else {
      await supabase.from('tasks').insert({
        title: form.title.trim(), description: form.description.trim() || null,
        priority: form.priority, due_date: form.due_date || null, category: form.category,
      });
      toast.success('Task created');
    }
    setDialogOpen(false);
  };

  const handleDelete = async (id: string) => {
    await supabase.from('tasks').delete().eq('id', id);
    toast.success('Task deleted');
  };

  const handleStatusChange = async (id: string, status: Task['status']) => {
    await supabase.from('tasks').update({ status }).eq('id', id);
  };

  const filtered = tasks.filter((t) => filter === 'all' ? true : t.status === filter);

  const columns: { status: Task['status']; label: string; color: string }[] = [
    { status: 'todo', label: 'To Do', color: 'border-t-2 border-t-slate-400' },
    { status: 'in_progress', label: 'In Progress', color: 'border-t-2 border-t-blue-400' },
    { status: 'done', label: 'Done', color: 'border-t-2 border-t-emerald-400' },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 p-4 lg:p-8">
      <PageHeader title="Tasks" description="Organize and track your work.">
        <div className="flex items-center gap-2">
          <div className="flex rounded-lg border border-border/50 bg-card/50 p-0.5">
            <button onClick={() => setViewMode('kanban')} className={cn('rounded-md p-1.5 transition-all', viewMode === 'kanban' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground')}>
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button onClick={() => setViewMode('list')} className={cn('rounded-md p-1.5 transition-all', viewMode === 'list' ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:text-foreground')}>
              <List className="h-4 w-4" />
            </button>
          </div>
          <Button onClick={openNew} className="glow-sm">
            <Plus className="mr-1.5 h-4 w-4" /> New Task
          </Button>
        </div>
      </PageHeader>

      {/* Filters */}
      <div className="flex items-center gap-2">
        {(['all', 'todo', 'in_progress', 'done'] as FilterStatus[]).map((f) => (
          <button key={f} onClick={() => setFilter(f)}
            className={cn('rounded-lg px-3 py-1.5 text-sm font-medium capitalize transition-all', filter === f ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent/5 hover:text-foreground')}>
            {f.replace('_', ' ')}
            <span className="ml-1.5 text-xs opacity-60">{f === 'all' ? tasks.length : tasks.filter((t) => t.status === f).length}</span>
          </button>
        ))}
      </div>

      {viewMode === 'kanban' ? (
        <div className="grid gap-4 lg:grid-cols-3">
          {columns.map((col) => {
            const colTasks = filtered.filter((t) => t.status === col.status);
            return (
              <div key={col.status} className="flex flex-col gap-2">
                <div className={cn('mb-2 flex items-center justify-between rounded-t-xl glass-card px-4 py-3', col.color)}>
                  <span className="text-sm font-semibold">{col.label}</span>
                  <span className="rounded-full bg-background/50 px-2 py-0.5 text-xs text-muted-foreground">{colTasks.length}</span>
                </div>
                <div className="flex flex-col gap-2">
                  <AnimatePresence>
                    {colTasks.map((task) => (
                      <motion.div key={task.id} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} transition={{ duration: 0.2 }}>
                        <TaskCard task={task} onEdit={() => openEdit(task)} onDelete={() => handleDelete(task.id)} onStatusChange={handleStatusChange} />
                      </motion.div>
                    ))}
                  </AnimatePresence>
                  {colTasks.length === 0 && (
                    <div className="rounded-xl border border-dashed border-border/40 p-8 text-center">
                      <p className="text-sm text-muted-foreground">No tasks</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.length === 0 && (
            <Card className="border-dashed border-border/50 bg-card/30 p-12 text-center">
              <ListChecks className="mx-auto mb-3 h-8 w-8 text-muted-foreground/50" />
              <p className="text-sm text-muted-foreground">No tasks here.</p>
            </Card>
          )}
          {filtered.map((task) => (
            <TaskListItem key={task.id} task={task} onEdit={() => openEdit(task)} onDelete={() => handleDelete(task.id)} onStatusChange={handleStatusChange} />
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="border-border/60 bg-card/80 backdrop-blur-xl">
          <DialogHeader><DialogTitle>{editing ? 'Edit Task' : 'New Task'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Title</Label>
              <Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="What needs to be done?" autoFocus />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Add details..." rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Priority</Label>
                <div className="flex gap-1.5">
                  {(['low', 'medium', 'high'] as Priority[]).map((p) => {
                    const cfg = PRIORITY_CONFIG[p];
                    return (
                      <button key={p} onClick={() => setForm({ ...form, priority: p })}
                        className={cn('flex-1 rounded-lg border px-2 py-2 text-xs font-medium capitalize transition-all', form.priority === p ? cn(cfg.bg, cfg.border, cfg.color) : 'border-border text-muted-foreground hover:bg-accent/5')}>
                        {p}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Due date</Label>
                <Input type="date" value={form.due_date} onChange={(e) => setForm({ ...form, due_date: e.target.value })} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleSave}>{editing ? 'Save Changes' : 'Create Task'}</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TaskCard({ task, onEdit, onDelete, onStatusChange }: { task: Task; onEdit: () => void; onDelete: () => void; onStatusChange: (id: string, s: Task['status']) => void }) {
  const cfg = PRIORITY_CONFIG[task.priority];
  const statusCfg = STATUS_CONFIG[task.status];
  return (
    <Card className="group cursor-pointer border-border/50 bg-card/60 p-4 backdrop-blur-xl transition-all hover:border-border hover:shadow-lg">
      <div className="flex items-start gap-2">
        <button onClick={() => onStatusChange(task.id, task.status === 'done' ? 'todo' : 'done')}
          className={cn('mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all', task.status === 'done' ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-primary')}>
          {task.status === 'done' && <Check className="h-3 w-3" />}
        </button>
        <div className="flex-1" onClick={onEdit}>
          <p className={cn('text-sm font-medium', task.status === 'done' && 'text-muted-foreground line-through')}>{task.title}</p>
          {task.description && <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{task.description}</p>}
          <div className="mt-2.5 flex items-center gap-2">
            <span className={cn('inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[10px] font-medium', cfg.bg, cfg.border, cfg.color)}>
              <Flag className="h-2.5 w-2.5" />{cfg.label}
            </span>
            {task.due_date && (
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <CalendarIcon className="h-3 w-3" />{formatDate(task.due_date)}
              </span>
            )}
            <span className={cn('rounded-md px-2 py-0.5 text-[10px] font-medium', statusCfg.bg, statusCfg.color)}>{statusCfg.label}</span>
          </div>
        </div>
        <button onClick={(e) => { e.stopPropagation(); onDelete(); }} className="rounded p-1 opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </Card>
  );
}

function TaskListItem({ task, onEdit, onDelete, onStatusChange }: { task: Task; onEdit: () => void; onDelete: () => void; onStatusChange: (id: string, s: Task['status']) => void }) {
  const cfg = PRIORITY_CONFIG[task.priority];
  return (
    <Card className="group flex items-center gap-3 border-border/50 bg-card/40 p-4 backdrop-blur-xl transition-all hover:border-border">
      <button onClick={() => onStatusChange(task.id, task.status === 'done' ? 'todo' : 'done')}
        className={cn('flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition-all', task.status === 'done' ? 'border-primary bg-primary text-primary-foreground' : 'border-border hover:border-primary')}>
        {task.status === 'done' && <Check className="h-3 w-3" />}
      </button>
      <div className="flex-1 cursor-pointer" onClick={onEdit}>
        <p className={cn('text-sm font-medium', task.status === 'done' && 'text-muted-foreground line-through')}>{task.title}</p>
      </div>
      <span className={cn('rounded-md border px-2 py-0.5 text-[10px] font-medium', cfg.bg, cfg.border, cfg.color)}>{cfg.label}</span>
      {task.due_date && <span className="text-xs text-muted-foreground">{formatDate(task.due_date)}</span>}
      <button onClick={onDelete} className="rounded p-1 opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive">
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </Card>
  );
}
