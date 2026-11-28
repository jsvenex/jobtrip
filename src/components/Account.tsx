import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { User } from '@supabase/supabase-js';
import type { SyncState } from '../useJobs';

const SYNC_TEXT: Record<SyncState, string> = {
  local: 'Saved in this browser',
  loading: 'Loading your jobs…',
  synced: 'Synced to your account',
  saving: 'Saving…',
  error: "Couldn't sync. Check your connection.",
};

interface Props {
  user: User | null;
  sync: SyncState;
  onSignIn: (email: string) => Promise<string | null>;
  onSignOut: () => void;
}

/** Sign in with an email link so the same jobs show on every device. */
export default function Account({ user, sync, onSignIn, onSignOut }: Props) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const close = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const err = await onSignIn(email.trim());
    setBusy(false);
    if (err) setError(err);
    else setSent(true);
  };

  return (
    <div className="account" ref={ref}>
      {user ? (
        <button className={`account-btn sync-${sync}`} onClick={() => setOpen((o) => !o)} aria-expanded={open} title={SYNC_TEXT[sync]}>
          <span className="account-avatar">{(user.email ?? '?')[0].toUpperCase()}</span>
          <span className="sync-dot" aria-hidden="true" />
        </button>
      ) : (
        <button className="btn" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          Sign in
        </button>
      )}

      {open && (
        <div className="account-panel" role="dialog" aria-label="Account">
          {user ? (
            <>
              <p className="account-email">{user.email}</p>
              <p className={`account-sync sync-${sync}`}>{SYNC_TEXT[sync]}</p>
              <button className="btn" onClick={() => { onSignOut(); setOpen(false); }}>Sign out</button>
            </>
          ) : sent ? (
            <>
              <p><strong>Check your email</strong></p>
              <p className="muted">We sent a sign-in link to {email}. Open it on this device to finish signing in.</p>
              <button className="link" onClick={() => setSent(false)}>Use a different email</button>
            </>
          ) : (
            <form onSubmit={submit}>
              <p><strong>Sync across your devices</strong></p>
              <p className="muted">Sign in to see the same jobs on your laptop and phone. No password needed.</p>
              <input type="email" required placeholder="Email address" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email address" />
              {error && <p className="account-error">{error}</p>}
              <button className="btn primary" disabled={busy}>{busy ? 'Sending…' : 'Email me a sign-in link'}</button>
            </form>
          )}
        </div>
      )}
    </div>
  );
}
