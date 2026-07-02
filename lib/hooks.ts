'use client';

import * as React from 'react';
import { supabase } from './supabase';

export function useRealtime<T>(
  table: string,
  options?: { order?: { column: string; ascending?: boolean } }
) {
  const [data, setData] = React.useState<T[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let query = supabase.from(table).select('*');
    if (options?.order) {
      query = query.order(options.order.column, {
        ascending: options.order.ascending ?? true,
      });
    }
    query.then(({ data, error }) => {
      if (!error && data) setData(data as T[]);
      setLoading(false);
    });

    const channel = supabase
      .channel(`${table}_changes`)
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table },
        (payload) => {
          if (payload.eventType === 'INSERT') {
            setData((prev) => [payload.new as T, ...prev]);
          } else if (payload.eventType === 'UPDATE') {
            setData((prev) =>
              prev.map((item) =>
                (item as any).id === payload.new.id ? (payload.new as T) : item
              )
            );
          } else if (payload.eventType === 'DELETE') {
            setData((prev) =>
              prev.filter((item) => (item as any).id !== payload.old.id)
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [table]);

  return { data, loading };
}

export function useCountdown(initialSeconds: number) {
  const [seconds, setSeconds] = React.useState(initialSeconds);
  const [active, setActive] = React.useState(false);

  React.useEffect(() => {
    if (!active || seconds <= 0) return;
    const interval = setInterval(() => setSeconds((s) => s - 1), 1000);
    return () => clearInterval(interval);
  }, [active, seconds]);

  const start = () => setActive(true);
  const pause = () => setActive(false);
  const reset = () => {
    setActive(false);
    setSeconds(initialSeconds);
  };

  const minutes = Math.floor(seconds / 60);
  const secs = seconds % 60;

  return { minutes, seconds: secs, active, start, pause, reset, total: seconds };
}
