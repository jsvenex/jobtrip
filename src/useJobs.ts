import { useCallback, useEffect, useRef, useState } from 'react';
import type { HistoryEntry, Job, Status } from './types';
import { SEED_JOBS } from './seed';
import { todayISO } from './utils';
import { supabase } from './supabase';

/** Demo mode is opened with ?demo in the address. It uses its own copy of the sample data. */
export const IS_DEMO = new URLSearchParams(window.location.search).has('demo');
const STORAGE_KEY = IS_DEMO ? 'jobtrip:demo' : 'jobtrip:jobs';

try {
  localStorage.removeItem('jobtrip:jobs:v1'); // old storage that only held the sample data
} catch {
  /* ignore */
}

function load(): Job[] {
  // The demo always opens with fresh sample data.
  if (IS_DEMO) return SEED_JOBS;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Job[];
  } catch {
    /* ignore corrupt storage */
  }
  return [];
}

export type JobDraft = Omit<Job, 'id'> & { id?: string };

const statusEntry = (status: Status, date = todayISO()): HistoryEntry => ({
  id: crypto.randomUUID(),
  date,
  kind: 'status',
  status,
});

export type SyncState = 'local' | 'loading' | 'synced' | 'saving' | 'error';

/**
 * Jobs live in this browser when signed out.
 * When signed in they are stored in Supabase (one row per job) so every device sees the same list.
 */
export function useJobs(userId: string | null = null) {
  const [jobs, setJobs] = useState<Job[]>(load);
  const [sync, setSync] = useState<SyncState>('local');
  const cloud = !!(supabase && userId && !IS_DEMO);
  // What the database currently holds, as id → JSON, so only changed jobs are sent.
  const remote = useRef<Map<string, string> | null>(null);
  // The last list that belonged to the signed-in account, so signing out never copies it into this browser.
  const cloudJobs = useRef<Job[] | null>(null);

  // Signed out: keep the browser copy up to date.
  useEffect(() => {
    if (cloud || jobs === cloudJobs.current) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(jobs));
    } catch {
      /* storage full / unavailable */
    }
  }, [jobs, cloud]);

  const fetchCloud = useCallback(
    async (firstLoad: boolean) => {
      if (!supabase || !userId) return;
      const { data, error } = await supabase.from('jobs').select('data').order('updated_at', { ascending: false });
      if (error) {
        console.error(error);
        setSync('error');
        return;
      }
      const rows = (data ?? []).map((r) => r.data as Job);
      const local = load();
      if (firstLoad && rows.length === 0 && local.length > 0) {
        // First sign-in on an empty account: upload the jobs already saved in this browser.
        remote.current = new Map();
        setJobs(local);
        return;
      }
      remote.current = new Map(rows.map((j) => [j.id, JSON.stringify(j)]));
      cloudJobs.current = rows;
      setJobs(rows);
      setSync('synced');
    },
    [userId],
  );

  // Load from the cloud on sign-in; go back to the browser copy on sign-out.
  useEffect(() => {
    remote.current = null;
    if (!cloud) {
      setSync('local');
      setJobs(load());
      return;
    }
    setSync('loading');
    fetchCloud(true);
    // Pick up changes made on another device when you come back to this tab.
    const onVisible = () => document.visibilityState === 'visible' && remote.current && fetchCloud(false);
    document.addEventListener('visibilitychange', onVisible);
    return () => document.removeEventListener('visibilitychange', onVisible);
  }, [cloud, fetchCloud]);

  // Push local edits to the cloud.
  useEffect(() => {
    if (cloud) cloudJobs.current = jobs;
    const before = remote.current;
    if (!cloud || !supabase || !userId || !before) return;
    const now = new Map(jobs.map((j) => [j.id, JSON.stringify(j)]));
    const changed = jobs.filter((j) => before.get(j.id) !== now.get(j.id));
    const removed = [...before.keys()].filter((id) => !now.has(id));
    if (changed.length === 0 && removed.length === 0) return;
    remote.current = now;
    setSync('saving');
    (async () => {
      const db = supabase!;
      const results = await Promise.all([
        changed.length
          ? db.from('jobs').upsert(
              changed.map((j) => ({ user_id: userId, id: j.id, data: j, updated_at: new Date().toISOString() })),
              { onConflict: 'user_id,id' },
            )
          : null,
        removed.length ? db.from('jobs').delete().in('id', removed) : null,
      ]);
      const failed = results.find((r) => r?.error);
      if (failed?.error) {
        console.error(failed.error);
        remote.current = before; // retry on the next change
        setSync('error');
      } else setSync('synced');
    })();
  }, [jobs, cloud, userId]);

  const save = useCallback((draft: JobDraft) => {
    setJobs((prev) => {
      const old = draft.id ? prev.find((j) => j.id === draft.id) : undefined;
      let history = draft.history ?? old?.history ?? [];
      if (!old) {
        history = [...history, statusEntry(draft.status, draft.status === 'applied' && draft.dateApplied ? draft.dateApplied : undefined)];
      } else if (old.status !== draft.status) {
        history = [...history, statusEntry(draft.status)];
      }
      if (old) return prev.map((j) => (j.id === old.id ? { ...j, ...draft, id: j.id, history } : j));
      return [{ ...draft, id: crypto.randomUUID(), history }, ...prev];
    });
  }, []);

  const move = useCallback((id: string, status: Status) => {
    setJobs((prev) =>
      prev.map((j) =>
        j.id === id && j.status !== status
          ? {
              ...j,
              status,
              dateApplied: j.dateApplied || (status === 'wishlist' ? '' : todayISO()),
              history: [...(j.history ?? []), statusEntry(status)],
            }
          : j,
      ),
    );
  }, []);

  const remove = useCallback((id: string) => setJobs((prev) => prev.filter((j) => j.id !== id)), []);
  const reset = useCallback(() => setJobs(SEED_JOBS), []);

  return { jobs, save, move, remove, reset, sync };
}
