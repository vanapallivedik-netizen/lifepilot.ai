'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, MessageSquare, Trash2, Send, Sparkles, User,
  Loader2, ChevronRight, Check, Clock, Brain, Zap,
  Calendar, BookOpen, Bell, Layers, FileText, GraduationCap,
  Dumbbell, ClipboardList, Lightbulb, X, Settings2,
  type LucideIcon,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useRealtime } from '@/lib/hooks';
import type { Conversation, Message, AIAction, Task, Habit, Note, CalendarEvent } from '@/lib/types';
import { sendChatMessage } from '@/lib/ai/client';
import type { ChatMessage } from '@/lib/ai/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { toast } from 'sonner';

const SUGGESTED_PROMPTS = [
  { icon: Brain, label: 'Plan my day', gradient: 'from-cyan-500 to-blue-500' },
  { icon: BookOpen, label: 'Create a study schedule', gradient: 'from-emerald-500 to-teal-500' },
  { icon: ClipboardList, label: 'Organize my homework', gradient: 'from-amber-500 to-orange-500' },
  { icon: GraduationCap, label: 'Prepare for an exam', gradient: 'from-rose-500 to-pink-500' },
  { icon: Dumbbell, label: 'Build a workout plan', gradient: 'from-sky-500 to-cyan-500' },
];

interface AIActionItem {
  id: string;
  label: string;
  description: string;
  icon: LucideIcon;
  color: string;
  bg: string;
}

const EXAM_ACTIONS: AIActionItem[] = [
  { id: 'add_calendar', label: 'Add exam to calendar', description: 'Schedule the exam on Friday at the right time', icon: Calendar, color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
  { id: 'study_schedule', label: 'Create 5-day study schedule', description: 'Daily study blocks from Monday to Friday', icon: BookOpen, color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { id: 'reminders', label: 'Set daily reminders', description: 'Get notified before each study session', icon: Bell, color: 'text-amber-400', bg: 'bg-amber-500/10' },
  { id: 'flashcards', label: 'Generate flashcards', description: 'Key terms and concepts for quick review', icon: Layers, color: 'text-rose-400', bg: 'bg-rose-500/10' },
  { id: 'study_time', label: 'Estimate study time', description: 'Calculate hours needed based on material', icon: Clock, color: 'text-sky-400', bg: 'bg-sky-500/10' },
];

function detectExamIntent(text: string): boolean {
  const lower = text.toLowerCase();
  const examKeywords = ['exam', 'test', 'quiz', 'midterm', 'final', 'assessment'];
  const timeKeywords = ['friday', 'monday', 'tuesday', 'wednesday', 'thursday', 'saturday', 'sunday', 'next week', 'tomorrow', 'today'];
  return examKeywords.some((k) => lower.includes(k)) && timeKeywords.some((k) => lower.includes(k));
}

export default function ChatPage() {
  const { data: conversations } = useRealtime<Conversation>('conversations', { order: { column: 'updated_at', ascending: false } });
  const { data: messages } = useRealtime<Message>('messages', { order: { column: 'created_at', ascending: true } });
  const { data: tasks } = useRealtime<Task>('tasks');
  const { data: habits } = useRealtime<Habit>('habits');
  const { data: notes } = useRealtime<Note>('notes');
  const { data: events } = useRealtime<CalendarEvent>('events');

  const [activeId, setActiveId] = React.useState<string | null>(null);
  const [input, setInput] = React.useState('');
  const [thinking, setThinking] = React.useState(false);
  const [examActionState, setExamActionState] = React.useState<{ messageId: string; selected: Set<string> } | null>(null);
  const [actionMode, setActionMode] = React.useState<'default' | 'customize'>('default');
  const scrollRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!activeId && conversations.length > 0) {
      setActiveId(conversations[0].id);
    }
  }, [conversations, activeId]);

  const active = conversations.find((c) => c.id === activeId);
  const activeMessages = messages.filter((m) => m.conversation_id === activeId);

  React.useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [activeMessages.length, thinking, examActionState]);

  const handleNewChat = async () => {
    const { data } = await supabase.from('conversations').insert({ title: 'New conversation' }).select().single();
    if (data) {
      setActiveId(data.id);
      setInput('');
      setExamActionState(null);
    }
  };

  const handleSend = async (overrideText?: string) => {
    const msg = (overrideText || input).trim();
    if (!msg || !active || thinking) return;
    setInput('');

    await supabase.from('messages').insert({
      conversation_id: active.id,
      role: 'user',
      content: msg,
      actions: [],
    });

    if (active.title === 'New conversation') {
      await supabase.from('conversations').update({ title: msg.slice(0, 40) }).eq('id', active.id);
    }

    setThinking(true);
    try {
      const history: ChatMessage[] = activeMessages.map((m) => ({
        role: m.role,
        content: m.content,
      }));
      history.push({ role: 'user', content: msg });

      const response = await sendChatMessage(history, {
        tasks: tasks.length,
        events: events.length,
        habits: habits.length,
        notes: notes.length,
      });

      const replyContent = response.content;
      const isExamFlow = detectExamIntent(msg);

      const { data: msgData } = await supabase.from('messages').insert({
        conversation_id: active.id,
        role: 'assistant',
        content: replyContent,
        actions: [],
      }).select().single();

      if (isExamFlow && msgData) {
        setExamActionState({
          messageId: msgData.id,
          selected: new Set(EXAM_ACTIONS.map((a) => a.id)),
        });
        setActionMode('default');
      }

      await supabase.from('conversations').update({ updated_at: new Date().toISOString() }).eq('id', active.id);
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Something went wrong';
      toast.error('AI request failed', { description: errorMsg });

      await supabase.from('messages').insert({
        conversation_id: active.id,
        role: 'assistant',
        content: "I couldn't reach the AI service right now. Please check your API key configuration and try again.",
        actions: [],
      });
    } finally {
      setThinking(false);
    }
  };

  const toggleAction = (id: string) => {
    if (!examActionState) return;
    setExamActionState((prev) => {
      if (!prev) return prev;
      const next = new Set(prev.selected);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return { ...prev, selected: next };
    });
  };

  const handleDoEverything = async () => {
    if (!examActionState) return;
    const selected = EXAM_ACTIONS.filter((a) => examActionState.selected.has(a.id));

    for (const action of selected) {
      if (action.id === 'add_calendar') {
        await supabase.from('events').insert({
          title: 'Biology Exam',
          day: 4,
          start_hour: 10,
          duration: 2,
          is_ai_suggested: true,
        });
      } else if (action.id === 'study_schedule') {
        const studyDays = [
          { title: 'Study: Biology Ch 1-3', day: 0 },
          { title: 'Study: Biology Practice', day: 1 },
          { title: 'Study: Biology Ch 4-6', day: 2 },
          { title: 'Study: Biology Practice 2', day: 3 },
          { title: 'Study: Biology Full Review', day: 4 },
        ];
        for (const s of studyDays) {
          await supabase.from('tasks').insert({
            title: s.title,
            priority: 'high',
            due_date: new Date(Date.now() + s.day * 86400000).toISOString().slice(0, 10),
            category: 'study',
          });
        }
      } else if (action.id === 'reminders') {
        toast.success('Daily study reminders enabled', { description: 'You\'ll be notified before each session' });
      } else if (action.id === 'flashcards') {
        await supabase.from('notes').insert({
          title: 'Biology Flashcards',
          content: 'Cell structure | Photosynthesis | DNA replication | Mitosis vs Meiosis | Enzymes | Cellular respiration | Genetics | Evolution',
          folder: 'Study',
        });
      } else if (action.id === 'study_time') {
        toast.success('Estimated study time: 8-10 hours', { description: 'Based on 6 chapters at ~1.5 hours each' });
      }
    }

    toast.success(`Completed ${selected.length} action${selected.length > 1 ? 's' : ''}`, {
      description: 'Your study plan is ready. Check Tasks and Calendar.',
    });
    setExamActionState(null);
  };

  const handleCustomize = () => {
    setActionMode('customize');
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)] lg:h-screen">
      {/* Sidebar — conversation history */}
      <aside className="hidden w-72 shrink-0 flex-col border-r border-border/40 bg-card/30 backdrop-blur-2xl md:flex">
        <div className="p-3">
          <Button onClick={handleNewChat} className="w-full justify-start gap-2">
            <Plus className="h-4 w-4" />
            New conversation
          </Button>
        </div>
        <ScrollArea className="flex-1 px-3">
          <div className="space-y-1 pb-3">
            <p className="px-3 py-2 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground/60">Recent</p>
            {conversations.length === 0 && (
              <p className="px-3 py-4 text-center text-xs text-muted-foreground">No conversations yet.</p>
            )}
            {conversations.map((c) => (
              <div
                key={c.id}
                onClick={() => { setActiveId(c.id); setExamActionState(null); }}
                className={cn(
                  'group flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm transition-all',
                  c.id === activeId
                    ? 'bg-primary/8 text-foreground'
                    : 'text-muted-foreground hover:bg-accent/5 hover:text-foreground',
                )}
              >
                <MessageSquare className="h-4 w-4 shrink-0 opacity-60" />
                <span className="flex-1 truncate">{c.title}</span>
                <button
                  onClick={async (e) => {
                    e.stopPropagation();
                    await supabase.from('conversations').delete().eq('id', c.id);
                    if (c.id === activeId) setActiveId(null);
                  }}
                  className="rounded p-1 opacity-0 transition-opacity group-hover:opacity-100 hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
          </div>
        </ScrollArea>
      </aside>

      {/* Chat area */}
      <div className="flex flex-1 flex-col">
        {/* Header */}
        <header className="flex items-center justify-between border-b border-border/40 px-4 py-3 lg:px-6">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-cyan-400 shadow-lg shadow-primary/20">
              <Sparkles className="h-4 w-4 text-white" />
            </div>
            <div>
              <h1 className="font-display text-sm font-semibold">Command Center</h1>
              <p className="text-xs text-muted-foreground">{active ? active.title : 'New conversation'}</p>
            </div>
          </div>
          <Button onClick={handleNewChat} variant="ghost" size="sm" className="md:hidden">
            <Plus className="h-4 w-4" />
          </Button>
        </header>

        {/* Messages */}
        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl px-4 py-6 lg:px-6">
            {!active || activeMessages.length === 0 ? (
              <EmptyState onPromptClick={(p) => handleSend(p)} />
            ) : (
              <div className="space-y-6">
                <AnimatePresence>
                  {activeMessages.map((m) => (
                    <motion.div
                      key={m.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3 }}
                      className={cn('flex gap-3', m.role === 'user' && 'flex-row-reverse')}
                    >
                      <div
                        className={cn(
                          'flex h-8 w-8 shrink-0 items-center justify-center rounded-lg',
                          m.role === 'assistant' ? 'bg-gradient-to-br from-primary to-cyan-400 shadow-lg shadow-primary/20' : 'bg-secondary',
                        )}
                      >
                        {m.role === 'assistant' ? <Sparkles className="h-4 w-4 text-white" /> : <User className="h-4 w-4 text-muted-foreground" />}
                      </div>
                      <div className={cn('max-w-[80%]', m.role === 'user' && 'flex flex-col items-end')}>
                        <div
                          className={cn(
                            'rounded-2xl px-4 py-3 text-sm leading-relaxed',
                            m.role === 'assistant'
                              ? 'border border-border/50 bg-card/60 backdrop-blur-xl'
                              : 'bg-primary text-primary-foreground shadow-lg shadow-primary/20',
                          )}
                        >
                          <p className="whitespace-pre-wrap">{m.content}</p>
                        </div>
                        {m.role === 'assistant' && examActionState?.messageId === m.id && (
                          <AIActionsCard
                            key={actionMode}
                            mode={actionMode}
                            selected={examActionState.selected}
                            onToggle={toggleAction}
                            onDoEverything={handleDoEverything}
                            onCustomize={handleCustomize}
                          />
                        )}
                      </div>
                    </motion.div>
                  ))}
                </AnimatePresence>
                {thinking && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-cyan-400 shadow-lg shadow-primary/20">
                      <Sparkles className="h-4 w-4 text-white" />
                    </div>
                    <div className="flex items-center gap-1.5 rounded-2xl border border-border/50 bg-card/60 px-4 py-3.5 backdrop-blur-xl">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-primary" />
                    </div>
                  </motion.div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Input area */}
        <div className="border-t border-border/40 bg-background/50 px-4 py-4 backdrop-blur-2xl lg:px-6">
          <div className="mx-auto max-w-3xl">
            {/* Suggested prompts */}
            {activeMessages.length === 0 && (
              <div className="mb-3 flex flex-wrap justify-center gap-2">
                {SUGGESTED_PROMPTS.map((p, i) => {
                  const Icon = p.icon;
                  return (
                    <motion.button
                      key={p.label}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.06 }}
                      onClick={() => handleSend(p.label)}
                      className="group flex items-center gap-2 rounded-full border border-border/50 bg-card/40 px-3.5 py-2 text-xs font-medium text-muted-foreground backdrop-blur-xl transition-all hover:border-border hover:bg-card/60 hover:text-foreground"
                    >
                      <span className={cn('flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br', p.gradient)}>
                        <Icon className="h-3 w-3 text-white" />
                      </span>
                      {p.label}
                    </motion.button>
                  );
                })}
              </div>
            )}
            <div className="relative flex items-end gap-2 rounded-2xl border border-border/60 bg-card/50 p-2 backdrop-blur-xl focus-within:border-primary/40 focus-within:ring-1 focus-within:ring-primary/20">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleSend(); } }}
                placeholder="Message LifePilot AI..."
                rows={1}
                className="max-h-32 flex-1 resize-none bg-transparent px-2 py-2 text-sm outline-none placeholder:text-muted-foreground"
                style={{ minHeight: '36px' }}
              />
              <Button onClick={() => handleSend()} disabled={!input.trim() || thinking} size="icon" className="h-9 w-9 shrink-0 rounded-xl">
                {thinking ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              </Button>
            </div>
            <p className="mt-2 text-center text-xs text-muted-foreground">LifePilot AI can make mistakes. Consider checking important info.</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function EmptyState({ onPromptClick }: { onPromptClick: (prompt: string) => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-16 text-center"
    >
      <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-cyan-400 shadow-lg shadow-primary/20">
        <Sparkles className="h-8 w-8 text-white" />
      </div>
      <h2 className="font-display text-2xl font-semibold">How can I help you today?</h2>
      <p className="mt-2 text-sm text-muted-foreground">I know your tasks, calendar, and habits — ask me anything.</p>
      <div className="mt-8 grid w-full max-w-lg gap-2.5 sm:grid-cols-2">
        {SUGGESTED_PROMPTS.map((s, i) => {
          const Icon = s.icon;
          return (
            <motion.button
              key={s.label}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 + i * 0.06 }}
              onClick={() => onPromptClick(s.label)}
              className="group flex items-center gap-3 rounded-xl border border-border/50 bg-card/40 p-3.5 text-left backdrop-blur-xl transition-all hover:border-border hover:bg-card/60 hover:shadow-lg"
            >
              <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br shadow-lg transition-transform group-hover:scale-110', s.gradient)}>
                <Icon className="h-4 w-4 text-white" />
              </span>
              <span className="text-sm font-medium text-foreground">{s.label}</span>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}

function AIActionsCard({
  mode,
  selected,
  onToggle,
  onDoEverything,
  onCustomize,
}: {
  mode: 'default' | 'customize';
  selected: Set<string>;
  onToggle: (id: string) => void;
  onDoEverything: () => void;
  onCustomize: () => void;
}) {
  const allSelected = EXAM_ACTIONS.every((a) => selected.has(a.id));

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
      className="mt-3 w-full max-w-md overflow-hidden rounded-2xl border border-primary/30 bg-gradient-to-br from-primary/8 via-card/60 to-cyan-500/5 backdrop-blur-xl"
    >
      {/* Header */}
      <div className="flex items-center gap-2.5 border-b border-border/40 px-5 py-4">
        <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-cyan-400 shadow-lg shadow-primary/20">
          <Zap className="h-4 w-4 text-white" />
        </div>
        <div>
          <p className="text-sm font-semibold">AI Actions</p>
          <p className="text-xs text-muted-foreground">
            {mode === 'default' ? 'All actions selected' : `${selected.size} of ${EXAM_ACTIONS.length} selected`}
          </p>
        </div>
        {mode === 'customize' && (
          <button
            onClick={() => {
              if (allSelected) {
                EXAM_ACTIONS.forEach((a) => { if (selected.has(a.id)) onToggle(a.id); });
              } else {
                EXAM_ACTIONS.forEach((a) => { if (!selected.has(a.id)) onToggle(a.id); });
              }
            }}
            className="ml-auto flex items-center gap-1.5 rounded-lg border border-border/50 px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent/5 hover:text-foreground"
          >
            {allSelected ? 'Unselect all' : 'Select all'}
          </button>
        )}
      </div>

      {/* Action items */}
      <div className="space-y-1 p-3">
        {EXAM_ACTIONS.map((action, i) => {
          const isSelected = selected.has(action.id);
          const Icon = action.icon;
          return (
            <motion.button
              key={action.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => {
                if (mode === 'default') onCustomize();
                onToggle(action.id);
              }}
              className={cn(
                'group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all',
                isSelected ? 'bg-background/40 hover:bg-background/60' : 'opacity-50 hover:opacity-100 hover:bg-background/30',
              )}
            >
              <div
                className={cn(
                  'flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-all',
                  isSelected ? 'border-primary bg-primary' : 'border-border bg-transparent',
                )}
              >
                {isSelected && <Check className="h-3 w-3 text-primary-foreground" strokeWidth={3} />}
              </div>
              <div className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-lg', action.bg)}>
                <Icon className={cn('h-4 w-4', action.color)} />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{action.label}</p>
                {mode === 'customize' && (
                  <p className="text-xs text-muted-foreground">{action.description}</p>
                )}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Footer buttons */}
      <div className="flex gap-2 border-t border-border/40 p-3">
        <Button
          onClick={onDoEverything}
          disabled={selected.size === 0}
          className="flex-1 gap-1.5 bg-gradient-to-r from-primary to-cyan-500 shadow-lg shadow-primary/20 hover:opacity-90"
        >
          <Zap className="h-4 w-4" />
          {mode === 'default' ? 'Do Everything' : `Run ${selected.size} Action${selected.size !== 1 ? 's' : ''}`}
        </Button>
        {mode === 'default' ? (
          <Button onClick={onCustomize} variant="outline" className="gap-1.5">
            <Settings2 className="h-4 w-4" />
            Customize
          </Button>
        ) : (
          <Button
            onClick={() => window.location.reload()}
            variant="ghost"
            className="gap-1.5"
          >
            <X className="h-4 w-4" />
            Cancel
          </Button>
        )}
      </div>
    </motion.div>
  );
}
