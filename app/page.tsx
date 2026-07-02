'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { useRef } from 'react';
import {
  Sparkles, MessageSquare, CheckSquare, Calendar, StickyNote,
  Repeat, BarChart3, ArrowRight, Brain, Star, CreditCard,
  Check, Quote, Zap, Clock, Bell, Layers, BookOpen,
  Twitter, Github, Linkedin, ArrowUpRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ThemeToggle } from '@/components/theme-toggle';
import { cn } from '@/lib/utils';

const FEATURES = [
  { icon: CheckSquare, title: 'Tasks', description: 'Capture anything and let AI prioritize, schedule, and break it down into steps that actually get done.', gradient: 'from-emerald-500 to-teal-500' },
  { icon: Calendar, title: 'Calendar', description: 'A unified view of your time — events, focus blocks, and AI-suggested time slots that fit around your life.', gradient: 'from-amber-500 to-orange-500' },
  { icon: StickyNote, title: 'Notes', description: 'Write freely. AI connects your notes to tasks, events, and study plans so nothing lives in isolation.', gradient: 'from-rose-500 to-pink-500' },
  { icon: Repeat, title: 'Habits', description: 'Build streaks with beautiful rings. AI nudges you at the right moment so consistency feels effortless.', gradient: 'from-cyan-500 to-sky-500' },
  { icon: BarChart3, title: 'Insights', description: 'See how you spend your time, where you slip, and what to change — with weekly AI reviews that actually help.', gradient: 'from-blue-500 to-indigo-500' },
  { icon: Brain, title: 'AI', description: 'One assistant that understands your whole life. It plans, reminds, and adapts — so you think less and do more.', gradient: 'from-primary to-cyan-400' },
];

const AI_EXAMPLES = [
  { input: 'I have a math exam Friday', actions: [
    { icon: BookOpen, label: 'Creates a 5-day study schedule', color: 'text-emerald-400' },
    { icon: Calendar, label: 'Adds "Calc II Review" to your calendar', color: 'text-amber-400' },
    { icon: Bell, label: 'Sets daily 7pm study reminders', color: 'text-rose-400' },
    { icon: Layers, label: 'Generates 40 flashcards from your notes', color: 'text-cyan-400' },
  ]},
  { input: 'Plan my product launch next week', actions: [
    { icon: CheckSquare, label: 'Creates 12 launch tasks across teams', color: 'text-emerald-400' },
    { icon: Calendar, label: 'Blocks focus time Mon–Thu for deep work', color: 'text-amber-400' },
    { icon: Bell, label: 'Reminds you to review the demo on Wed', color: 'text-rose-400' },
    { icon: BookOpen, label: 'Drafts a launch checklist in Notes', color: 'text-cyan-400' },
  ]},
  { input: 'I keep skipping my workouts', actions: [
    { icon: Repeat, label: 'Reschedules workouts to your most consistent time', color: 'text-emerald-400' },
    { icon: Bell, label: 'Adds a 6am nudge with a motivational prompt', color: 'text-rose-400' },
    { icon: Calendar, label: 'Books recurring gym slots on your calendar', color: 'text-amber-400' },
    { icon: BarChart3, label: 'Tracks your streak and flags at-risk days', color: 'text-blue-400' },
  ]},
];

const TESTIMONIALS = [
  { name: 'Sarah Chen', role: 'Product Manager at Linear', text: "I typed 'I'm overwhelmed' and LifePilot reorganized my entire week. It moved three meetings, blocked focus time, and created a recovery plan. I've never felt this in control.", avatar: 'SC', rating: 5 },
  { name: 'Marcus Johnson', role: 'Software Engineer at Vercel', text: "The AI Action Engine is unreal. I said 'prep for my system design interview' and it built a 3-week study plan, scheduled practice sessions, and generated flashcards.", avatar: 'MJ', rating: 5 },
  { name: 'Emily Rodriguez', role: 'Designer at Figma', text: "I stopped using five different apps. Now I just tell LifePilot what's on my mind and it handles the rest. My habits have never been this consistent.", avatar: 'ER', rating: 5 },
  { name: 'David Park', role: 'Founder at Loop', text: "My weekly review used to take an hour. Now LifePilot summarizes my week, shows what slipped, and suggests next week's focus in 30 seconds.", avatar: 'DP', rating: 5 },
  { name: 'Aisha Patel', role: 'Medical Student', text: 'I told it about my board exam and it created a study schedule that adapted as I fell behind. I felt supported instead of stressed. Genuinely life-changing.', avatar: 'AP', rating: 5 },
  { name: 'Tom Wright', role: 'CTO at Northwind', text: 'We replaced Asana, Notion, and Google Calendar for our team. One message and the whole team knows what to do. The AI scheduling alone pays for itself.', avatar: 'TW', rating: 5 },
];

const PRICING = [
  { name: 'Free', price: '$0', period: 'forever', description: 'Everything you need to feel the difference.', features: ['Tasks, Calendar & Notes', 'Habits with streaks', '10 AI actions per day', 'Basic weekly insights'], cta: 'Get Started', highlighted: false },
  { name: 'Pro', price: '$12', period: 'per month', description: 'For people who want their life on autopilot.', features: ['Unlimited AI actions', 'AI Action Engine', 'Smart scheduling & rescheduling', 'Flashcard & study plan generation', 'Advanced insights & reviews', 'Priority support'], cta: 'Start Free Trial', highlighted: true },
  { name: 'Team', price: '$24', period: 'per user/mo', description: 'For teams that move fast together.', features: ['Everything in Pro', 'Shared workspaces & calendars', 'Team AI actions & assignments', 'Admin controls & roles', 'SSO & audit logs'], cta: 'Contact Sales', highlighted: false },
];

const FOOTER_LINKS = [
  { title: 'Product', links: ['Features', 'Pricing', 'AI Action Engine', 'Changelog', 'Roadmap'] },
  { title: 'Company', links: ['About', 'Blog', 'Careers', 'Press', 'Contact'] },
  { title: 'Resources', links: ['Help Center', 'Community', 'Templates', 'API Docs', 'Status'] },
  { title: 'Legal', links: ['Privacy', 'Terms', 'Security', 'Cookies', 'DPA'] },
];

function AnimatedScreenshot() {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: '-100px' });

  return (
    <div ref={ref} className="relative mx-auto mt-24 max-w-5xl">
      <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-b from-primary/20 via-cyan-500/10 to-transparent blur-3xl" />
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.96 }}
        animate={inView ? { opacity: 1, y: 0, scale: 1 } : {}}
        transition={{ duration: 0.8, ease: [0.25, 0.1, 0.25, 1] }}
        className="relative overflow-hidden rounded-2xl border border-border/60 bg-card/50 shadow-2xl backdrop-blur-xl"
      >
        {/* Browser chrome */}
        <div className="flex items-center gap-2 border-b border-border/50 px-4 py-3">
          <div className="flex gap-1.5">
            <div className="h-3 w-3 rounded-full bg-rose-500/60" />
            <div className="h-3 w-3 rounded-full bg-amber-500/60" />
            <div className="h-3 w-3 rounded-full bg-emerald-500/60" />
          </div>
          <div className="mx-auto flex items-center gap-2 rounded-md bg-background/50 px-3 py-1 text-xs text-muted-foreground">
            <Sparkles className="h-3 w-3 text-primary" />lifepilot.ai/dashboard
          </div>
        </div>

        {/* Animated dashboard content */}
        <div className="grid grid-cols-1 gap-4 p-6 sm:grid-cols-3">
          {/* Today's tasks */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="rounded-xl border border-border/50 bg-background/40 p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Today&apos;s Tasks</span>
              <CheckSquare className="h-4 w-4 text-primary" />
            </div>
            <div className="space-y-2">
              {['Review roadmap', 'Client call prep', 'Morning run'].map((t, i) => (
                <motion.div
                  key={t}
                  initial={{ opacity: 0 }}
                  animate={inView ? { opacity: 1 } : {}}
                  transition={{ delay: 0.5 + i * 0.15 }}
                  className="flex items-center gap-2 text-sm"
                >
                  <div className={cn('h-3.5 w-3.5 rounded-md border', i === 2 ? 'border-primary bg-primary' : 'border-border')} />
                  <span className={i === 2 ? 'text-muted-foreground line-through' : ''}>{t}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* AI suggestion */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ delay: 0.5, duration: 0.5 }}
            className="rounded-xl border border-primary/30 bg-primary/5 p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-medium text-primary">AI Suggestion</span>
              <Brain className="h-4 w-4 text-primary" />
            </div>
            <p className="text-sm leading-relaxed text-foreground/80">You have 2 high-priority tasks today. I&apos;ve blocked 9–11am for focused work before your 2pm review.</p>
            <div className="mt-3 flex gap-1.5">
              <span className="rounded-md border border-primary/30 bg-primary/10 px-2 py-1 text-[10px] font-medium text-primary">Block time</span>
              <span className="rounded-md border border-primary/30 bg-primary/10 px-2 py-1 text-[10px] font-medium text-primary">View tasks</span>
            </div>
          </motion.div>

          {/* Habits */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ delay: 0.7, duration: 0.5 }}
            className="rounded-xl border border-border/50 bg-background/40 p-4"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground">Habits</span>
              <Repeat className="h-4 w-4 text-primary" />
            </div>
            <div className="flex items-center justify-around">
              {['12', '8', '21'].map((s, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className="relative flex h-12 w-12 items-center justify-center">
                    <svg className="h-12 w-12 -rotate-90" viewBox="0 0 48 48">
                      <circle cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="3" className="text-border" />
                      <motion.circle
                        cx="24" cy="24" r="20" fill="none" stroke="currentColor" strokeWidth="3"
                        strokeDasharray={`${(0.6 + i * 0.15) * 125.6} 125.6`} strokeLinecap="round"
                        className="text-primary"
                        initial={{ strokeDashoffset: 125.6 }}
                        animate={inView ? { strokeDashoffset: 0 } : {}}
                        transition={{ delay: 0.9 + i * 0.2, duration: 1, ease: 'easeOut' }}
                      />
                    </svg>
                    <span className="absolute text-xs font-semibold">{s}</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}

function AIActionEngine() {
  const [activeExample, setActiveExample] = useState(0);
  const [visibleActions, setVisibleActions] = useState(0);

  useEffect(() => {
    setVisibleActions(0);
    const timers: ReturnType<typeof setTimeout>[] = [];
    for (let i = 0; i < AI_EXAMPLES[activeExample].actions.length; i++) {
      timers.push(setTimeout(() => setVisibleActions(i + 1), 600 + i * 500));
    }
    return () => timers.forEach(clearTimeout);
  }, [activeExample]);

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveExample((prev) => (prev + 1) % AI_EXAMPLES.length);
    }, 6000);
    return () => clearInterval(interval);
  }, []);

  const example = AI_EXAMPLES[activeExample];

  return (
    <section id="ai-engine" className="relative z-10 mx-auto max-w-7xl px-6 py-32">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mx-auto max-w-2xl text-center"
      >
        <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/5 px-3 py-1 text-xs font-medium text-primary backdrop-blur-xl">
          <Zap className="h-3 w-3" />AI Action Engine
        </div>
        <h2 className="font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
          One message becomes
          <br /><span className="gradient-text">a whole plan.</span>
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground text-balance">
          Tell LifePilot what&apos;s on your mind. It thinks, then acts — creating tasks, events, reminders, and study materials automatically.
        </p>
      </motion.div>

      <div className="mx-auto mt-16 max-w-4xl">
        {/* Example selector */}
        <div className="mb-8 flex flex-wrap justify-center gap-2">
          {AI_EXAMPLES.map((ex, i) => (
            <button
              key={i}
              onClick={() => setActiveExample(i)}
              className={cn(
                'rounded-full border px-4 py-2 text-xs font-medium transition-all',
                i === activeExample
                  ? 'border-primary/50 bg-primary/10 text-primary'
                  : 'border-border/50 bg-card/30 text-muted-foreground hover:text-foreground'
              )}
            >
              {ex.input}
            </button>
          ))}
        </div>

        {/* Flow visualization */}
        <div className="relative overflow-hidden rounded-3xl border border-border/50 bg-card/40 p-8 backdrop-blur-xl sm:p-12">
          <div className="absolute left-1/2 top-0 h-48 w-48 -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />

          {/* Input bubble */}
          <motion.div
            key={`input-${activeExample}`}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="relative mx-auto max-w-md"
          >
            <div className="flex items-start gap-3 rounded-2xl border border-border/60 bg-background/60 p-4 backdrop-blur-xl">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-primary to-cyan-400">
                <MessageSquare className="h-4 w-4 text-white" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">You</p>
                <p className="mt-0.5 text-sm font-medium">&ldquo;{example.input}&rdquo;</p>
              </div>
            </div>
          </motion.div>

          {/* Arrow */}
          <div className="my-6 flex justify-center">
            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-1"
            >
              <div className="h-8 w-px bg-gradient-to-b from-primary/50 to-primary" />
              <Brain className="h-6 w-6 text-primary" />
              <div className="h-8 w-px bg-gradient-to-b from-primary to-primary/50" />
            </motion.div>
          </div>

          {/* AI thinking label */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: visibleActions > 0 ? 1 : 0.5 }}
            className="mb-6 text-center text-xs font-medium text-primary"
          >
            {visibleActions === 0 ? 'Thinking...' : `Created ${visibleActions} of ${example.actions.length} actions`}
          </motion.p>

          {/* Action cards */}
          <div className="grid gap-3 sm:grid-cols-2">
            {example.actions.map((action, i) => {
              const Icon = action.icon;
              const isVisible = i < visibleActions;
              return (
                <motion.div
                  key={`${activeExample}-${i}`}
                  initial={{ opacity: 0, x: -20, scale: 0.95 }}
                  animate={isVisible ? { opacity: 1, x: 0, scale: 1 } : { opacity: 0, x: -20, scale: 0.95 }}
                  transition={{ duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
                  className="flex items-center gap-3 rounded-xl border border-border/50 bg-background/40 p-3 backdrop-blur-xl"
                >
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-background/60">
                    <Icon className={cn('h-4 w-4', action.color)} />
                  </div>
                  <span className="text-sm">{action.label}</span>
                  <Check className="ml-auto h-4 w-4 text-emerald-400" />
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export default function LandingPage() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-background">
      {/* Background effects */}
      <div className="pointer-events-none fixed inset-0">
        <div className="absolute left-1/2 top-0 h-[600px] w-[900px] -translate-x-1/2 rounded-full bg-primary/8 blur-[120px]" />
        <div className="absolute right-0 top-1/3 h-[400px] w-[400px] rounded-full bg-cyan-500/8 blur-[100px]" />
        <div className="absolute bottom-0 left-0 h-[400px] w-[500px] rounded-full bg-blue-500/8 blur-[100px]" />
        <div className="absolute inset-0 grid-bg opacity-30" />
      </div>

      {/* Nav */}
      <header className="relative z-40">
        <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-cyan-400 shadow-lg shadow-primary/20">
              <Sparkles className="h-5 w-5 text-white" />
            </div>
            <span className="font-display text-lg font-semibold tracking-tight">LifePilot AI</span>
          </Link>
          <div className="hidden items-center gap-8 md:flex">
            <Link href="#ai-engine" className="text-sm text-muted-foreground transition-colors hover:text-foreground">AI Engine</Link>
            <Link href="#features" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Features</Link>
            <Link href="#testimonials" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Stories</Link>
            <Link href="#pricing" className="text-sm text-muted-foreground transition-colors hover:text-foreground">Pricing</Link>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/dashboard">
              <Button variant="ghost" size="sm" className="hidden sm:flex">Sign In</Button>
            </Link>
            <Link href="/dashboard">
              <Button size="sm" className="glow-sm">Get Started <ArrowRight className="ml-1.5 h-3.5 w-3.5" /></Button>
            </Link>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pt-20 pb-12 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="mx-auto mb-8 inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/50 px-4 py-1.5 text-xs font-medium text-muted-foreground backdrop-blur-xl"
        >
          <span className="flex h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
          Now with AI Action Engine
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="mx-auto max-w-4xl font-display text-5xl font-semibold leading-[1.05] tracking-tight text-balance sm:text-6xl md:text-7xl"
        >
          One Message.
          <br />
          <span className="gradient-text">Your Whole Day Organized.</span>
        </motion.h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mx-auto mt-8 max-w-2xl text-lg text-muted-foreground text-balance sm:text-xl"
        >
          Tell LifePilot anything, and it automatically creates tasks, calendar events, reminders, and study plans.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Link href="/dashboard">
            <Button size="lg" className="group h-12 px-8 text-base glow">
              Get Started Free <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-1" />
            </Button>
          </Link>
          <Link href="/chat">
            <Button variant="outline" size="lg" className="h-12 px-8 text-base backdrop-blur-xl">
              <MessageSquare className="mr-2 h-4 w-4" />Try the AI Chat
            </Button>
          </Link>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="mt-6 text-xs text-muted-foreground"
        >
          No credit card required &middot; Free forever plan
        </motion.p>
      </section>

      {/* Animated product screenshot */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 pb-24">
        <AnimatedScreenshot />
      </section>

      {/* AI Action Engine */}
      <AIActionEngine />

      {/* Features grid */}
      <section id="features" className="relative z-10 mx-auto max-w-7xl px-6 py-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-2xl text-center"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/50 px-3 py-1 text-xs font-medium text-primary backdrop-blur-xl">
            <Layers className="h-3 w-3" />Everything connected
          </div>
          <h2 className="font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Six tools. One workspace.
            <br /><span className="text-muted-foreground">Zero switching costs.</span>
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground text-balance">
            Each part of LifePilot talks to the others. Your tasks inform your calendar, your habits inform your insights, and AI ties it all together.
          </p>
        </motion.div>

        <div className="mt-16 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={f.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
                className="group relative overflow-hidden rounded-2xl border border-border/50 bg-card/40 p-6 backdrop-blur-xl transition-all hover:border-border hover:bg-card/60"
              >
                <div className={cn('mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br shadow-lg transition-transform group-hover:scale-110', f.gradient)}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <h3 className="mb-2 font-display text-lg font-semibold">{f.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{f.description}</p>
                <div className="absolute -bottom-px left-0 h-px w-0 bg-gradient-to-r from-primary to-cyan-400 transition-all duration-500 group-hover:w-full" />
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="relative z-10 mx-auto max-w-7xl px-6 py-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-2xl text-center"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/50 px-3 py-1 text-xs font-medium text-primary backdrop-blur-xl">
            <Quote className="h-3 w-3" />Loved by thousands
          </div>
          <h2 className="font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            People get their time back.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground text-balance">
            From students to founders to teams — LifePilot helps them spend less time managing and more time doing.
          </p>
        </motion.div>

        <div className="mt-16 columns-1 gap-5 sm:columns-2 lg:columns-3 [&>*]:mb-5">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: (i % 3) * 0.1 }}
              className="break-inside-avoid rounded-2xl border border-border/50 bg-card/40 p-6 backdrop-blur-xl transition-colors hover:bg-card/60"
            >
              <div className="mb-4 flex gap-0.5">
                {Array.from({ length: t.rating }).map((_, s) => (
                  <Star key={s} className="h-4 w-4 fill-amber-400 text-amber-400" />
                ))}
              </div>
              <p className="text-sm leading-relaxed text-foreground/90">&ldquo;{t.text}&rdquo;</p>
              <div className="mt-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-primary to-cyan-400 text-sm font-semibold text-white">
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-semibold">{t.name}</p>
                  <p className="text-xs text-muted-foreground">{t.role}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="relative z-10 mx-auto max-w-7xl px-6 py-32">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-2xl text-center"
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-border/60 bg-card/50 px-3 py-1 text-xs font-medium text-primary backdrop-blur-xl">
            <CreditCard className="h-3 w-3" />Pricing
          </div>
          <h2 className="font-display text-4xl font-semibold tracking-tight text-balance sm:text-5xl">
            Start free. Upgrade when it pays for itself.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-muted-foreground text-balance">
            Every plan includes the AI Action Engine. The difference is how much it does for you.
          </p>
        </motion.div>

        <div className="mt-16 grid gap-5 lg:grid-cols-3">
          {PRICING.map((p, i) => (
            <motion.div
              key={p.name}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className={cn(
                'relative flex flex-col rounded-2xl border p-8 backdrop-blur-xl transition-all',
                p.highlighted
                  ? 'border-primary/50 bg-card/60 shadow-2xl shadow-primary/10 lg:scale-105'
                  : 'border-border/50 bg-card/40 hover:border-border'
              )}
            >
              {p.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-gradient-to-r from-primary to-cyan-400 px-3 py-1 text-xs font-medium text-white shadow-lg">
                  Most Popular
                </div>
              )}
              <h3 className="font-display text-xl font-semibold">{p.name}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{p.description}</p>
              <div className="mt-6 flex items-baseline gap-1">
                <span className="font-display text-4xl font-semibold">{p.price}</span>
                <span className="text-sm text-muted-foreground">/{p.period}</span>
              </div>
              <ul className="mt-6 flex-1 space-y-3">
                {p.features.map((feat) => (
                  <li key={feat} className="flex items-center gap-2.5 text-sm">
                    <div className="flex h-5 w-5 items-center justify-center rounded-full bg-primary/10">
                      <Check className="h-3 w-3 text-primary" />
                    </div>
                    {feat}
                  </li>
                ))}
              </ul>
              <Link href="/dashboard" className="mt-8">
                <Button className="w-full" variant={p.highlighted ? 'default' : 'outline'}>
                  {p.cta}
                </Button>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative z-10 mx-auto max-w-7xl px-6 py-24">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl border border-border/50 bg-gradient-to-br from-primary/10 via-card/40 to-cyan-500/10 p-12 text-center backdrop-blur-xl sm:p-20"
        >
          <div className="absolute left-1/2 top-0 h-64 w-64 -translate-x-1/2 rounded-full bg-primary/20 blur-3xl" />
          <h2 className="relative font-display text-3xl font-semibold tracking-tight text-balance sm:text-5xl">
            Stop managing your life.
            <br />Start living it.
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-muted-foreground text-balance">
            Join thousands of people who let LifePilot handle the planning — so they can focus on the doing.
          </p>
          <Link href="/dashboard" className="relative mt-8 inline-block">
            <Button size="lg" className="h-12 px-8 text-base glow">
              Get Started for Free <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/50 bg-card/20 backdrop-blur-xl">
        <div className="mx-auto max-w-7xl px-6 py-16">
          <div className="grid gap-12 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr]">
            {/* Brand */}
            <div className="lg:pr-8">
              <Link href="/" className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-cyan-400 shadow-lg shadow-primary/20">
                  <Sparkles className="h-5 w-5 text-white" />
                </div>
                <span className="font-display text-lg font-semibold tracking-tight">LifePilot AI</span>
              </Link>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
                One message. Your whole day organized. The AI workspace that turns your words into a plan.
              </p>
              <div className="mt-6 flex gap-3">
                {[Twitter, Github, Linkedin].map((Icon, i) => (
                  <a
                    key={i}
                    href="#"
                    className="flex h-9 w-9 items-center justify-center rounded-lg border border-border/50 bg-card/40 text-muted-foreground transition-all hover:border-primary/50 hover:text-primary"
                  >
                    <Icon className="h-4 w-4" />
                  </a>
                ))}
              </div>
            </div>

            {/* Link columns */}
            {FOOTER_LINKS.map((col) => (
              <div key={col.title}>
                <h4 className="text-sm font-semibold">{col.title}</h4>
                <ul className="mt-4 space-y-3">
                  {col.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Bottom bar */}
          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border/50 pt-8 sm:flex-row">
            <p className="text-sm text-muted-foreground">
              &copy; {new Date().getFullYear()} LifePilot AI. All rights reserved.
            </p>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="flex h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              All systems operational
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
