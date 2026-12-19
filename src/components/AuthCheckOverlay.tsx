import { useEffect, useState } from 'react';

export function AuthCheckOverlay({ phase }: { phase: 'session' | 'broker' }) {
  const [slow, setSlow] = useState(false);

  useEffect(() => {
    setSlow(false);
    const timer = window.setTimeout(() => setSlow(true), 4_000);
    return () => window.clearTimeout(timer);
  }, [phase]);

  return (
    <div className="auth-check-backdrop fixed inset-0 z-[1000] grid place-items-center p-6" role="status" aria-live="polite">
      <div className="auth-check-panel w-full max-w-sm rounded-3xl border border-sky-300/25 bg-[#0b1e3b] px-7 py-8 text-center shadow-[0_24px_80px_rgba(0,0,0,0.55)]">
        <div className="auth-check-orbit mx-auto mb-6 grid size-16 place-items-center rounded-full" aria-hidden="true">
          <span className="auth-check-core size-4 rounded-full bg-sky-300" />
        </div>
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-amber-300">PCSS II Robotics</p>
        <h1 className="mt-2 text-xl font-bold text-white">{phase === 'session' ? 'Checking school sign-in' : 'Connecting your school account'}</h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-300">{slow ? 'This is taking a little longer than usual. Please wait.' : 'Getting your Robotics space ready.'}</p>
      </div>
    </div>
  );
}
