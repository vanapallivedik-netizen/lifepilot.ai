'use client';

import * as React from 'react';
import { motion } from 'framer-motion';
import {
  Plus, Search, Pin, PinOff, Trash2, Pencil, StickyNote, X,
  Sparkles, Folder, FileText,
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useRealtime } from '@/lib/hooks';
import { type Note, NOTE_COLORS } from '@/lib/types';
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
import { MotionCard } from '@/components/motion';

export default function NotesPage() {
  const { data: notes } = useRealtime<Note>('notes', { order: { column: 'updated_at', ascending: false } });
  const [search, setSearch] = React.useState('');
  const [dialogOpen, setDialogOpen] = React.useState(false);
  const [editing, setEditing] = React.useState<Note | null>(null);
  const [form, setForm] = React.useState({ title: '', content: '', color: NOTE_COLORS[0] });
  const [selectedFolder, setSelectedFolder] = React.useState<string | null>(null);

  const openNew = () => { setEditing(null); setForm({ title: '', content: '', color: NOTE_COLORS[0] }); setDialogOpen(true); };
  const openEdit = (note: Note) => { setEditing(note); setForm({ title: note.title, content: note.content, color: note.color }); setDialogOpen(true); };

  const handleSave = async () => {
    if (!form.title.trim()) { toast.error('Note title is required'); return; }
    if (editing) {
      await supabase.from('notes').update({ title: form.title.trim(), content: form.content, color: form.color, updated_at: new Date().toISOString() }).eq('id', editing.id);
      toast.success('Note updated');
    } else {
      await supabase.from('notes').insert({ title: form.title.trim(), content: form.content, color: form.color });
      toast.success('Note created');
    }
    setDialogOpen(false);
  };

  const folders = Array.from(new Set(notes.map((n) => n.folder)));

  const filtered = notes.filter((n) => {
    const q = search.toLowerCase();
    const matchesSearch = n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q);
    const matchesFolder = !selectedFolder || n.folder === selectedFolder;
    return matchesSearch && matchesFolder;
  });

  const pinned = filtered.filter((n) => n.pinned);
  const unpinned = filtered.filter((n) => !n.pinned);

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-4 lg:p-8">
      <PageHeader title="Notes" description="Capture and organize your ideas.">
        <Button onClick={openNew} className="glow-sm"><Plus className="mr-1.5 h-4 w-4" /> New Note</Button>
      </PageHeader>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative max-w-md flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search notes..." className="pl-9" />
          {search && <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>}
        </div>
        <div className="flex gap-1.5 overflow-x-auto pb-1 no-scrollbar">
          <button onClick={() => setSelectedFolder(null)} className={cn('flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all', !selectedFolder ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent/5')}>
            <Folder className="h-3 w-3" />All
          </button>
          {folders.map((f) => (
            <button key={f} onClick={() => setSelectedFolder(f)} className={cn('flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all', selectedFolder === f ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent/5')}>
              <FileText className="h-3 w-3" />{f}
            </button>
          ))}
        </div>
      </div>

      {pinned.length > 0 && (
        <div>
          <div className="mb-3 flex items-center gap-2"><Pin className="h-3.5 w-3.5 text-primary" /><h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pinned</h2></div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{pinned.map((note, i) => <NoteCard key={note.id} note={note} onEdit={() => openEdit(note)} index={i} />)}</div>
        </div>
      )}

      <div>
        {filtered.length === 0 && (
          <Card className="border-dashed border-border/50 bg-card/30 p-12 text-center">
            <StickyNote className="mx-auto mb-3 h-8 w-8 text-muted-foreground/50" />
            <p className="text-sm text-muted-foreground">{search ? 'No notes match your search.' : 'No notes yet. Create one to get started.'}</p>
          </Card>
        )}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{unpinned.map((note, i) => <NoteCard key={note.id} note={note} onEdit={() => openEdit(note)} index={i} />)}</div>
      </div>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl border-border/60 bg-card/80 backdrop-blur-xl">
          <DialogHeader><DialogTitle>{editing ? 'Edit Note' : 'New Note'}</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2"><Label>Title</Label><Input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Note title" autoFocus /></div>
            <div className="space-y-2"><Label>Content</Label><Textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Write your note..." rows={8} /></div>
            <div className="space-y-2"><Label>Color</Label><div className="flex gap-2">{NOTE_COLORS.map((c, i) => (<button key={i} onClick={() => setForm({ ...form, color: c })} className={cn('h-9 w-9 rounded-lg border-2 transition-all', c, form.color === c ? 'ring-2 ring-primary ring-offset-2 ring-offset-background' : '')} />))}</div></div>
            {editing && (
              <button onClick={async () => {
                const summary = form.content.slice(0, 200) + (form.content.length > 200 ? '...' : '');
                await supabase.from('notes').update({ ai_summary: summary }).eq('id', editing.id);
                toast.success('AI summary generated');
              }} className="flex items-center gap-2 rounded-lg border border-primary/30 bg-primary/5 px-3 py-2 text-xs font-medium text-primary transition-all hover:bg-primary/10">
                <Sparkles className="h-3.5 w-3.5" />AI Summarize
              </button>
            )}
          </div>
          <DialogFooter><Button variant="outline" onClick={() => setDialogOpen(false)}>Cancel</Button><Button onClick={handleSave}>{editing ? 'Save' : 'Create'}</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function NoteCard({ note, onEdit, index }: { note: Note; onEdit: () => void; index: number }) {
  return (
    <MotionCard delay={index * 0.04}>
      <Card className={cn('group relative flex flex-col border bg-card/40 p-5 backdrop-blur-xl transition-all hover:shadow-lg', note.color)}>
        <div className="mb-2 flex items-start justify-between gap-2">
          <h3 className="font-display text-base font-semibold leading-tight">{note.title}</h3>
          <div className="flex items-center gap-0.5 opacity-0 transition-opacity group-hover:opacity-100">
            <button onClick={async (e) => { e.stopPropagation(); await supabase.from('notes').update({ pinned: !note.pinned }).eq('id', note.id); }} className="rounded-md p-1 text-muted-foreground hover:bg-accent/10 hover:text-foreground">{note.pinned ? <PinOff className="h-3.5 w-3.5" /> : <Pin className="h-3.5 w-3.5" />}</button>
            <button onClick={(e) => { e.stopPropagation(); onEdit(); }} className="rounded-md p-1 text-muted-foreground hover:bg-accent/10 hover:text-foreground"><Pencil className="h-3.5 w-3.5" /></button>
            <button onClick={async (e) => { e.stopPropagation(); await supabase.from('notes').delete().eq('id', note.id); }} className="rounded-md p-1 text-muted-foreground hover:bg-destructive/10 hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
          </div>
        </div>
        <p className="flex-1 whitespace-pre-wrap text-sm leading-relaxed text-muted-foreground line-clamp-6">{note.content || 'Empty note'}</p>
        {note.ai_summary && (
          <div className="mt-3 rounded-lg border border-primary/20 bg-primary/5 p-2.5">
            <div className="flex items-center gap-1.5 text-[10px] font-medium text-primary"><Sparkles className="h-3 w-3" />AI Summary</div>
            <p className="mt-1 text-xs text-muted-foreground line-clamp-2">{note.ai_summary}</p>
          </div>
        )}
        <div className="mt-3 flex items-center justify-between">
          <span className="text-xs text-muted-foreground/60">{new Date(note.updated_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</span>
          <span className="text-[10px] text-muted-foreground/40">{note.folder}</span>
        </div>
        {note.pinned && <Pin className="absolute right-3 top-3 h-3.5 w-3.5 text-primary opacity-100 group-hover:opacity-0" />}
      </Card>
    </MotionCard>
  );
}
