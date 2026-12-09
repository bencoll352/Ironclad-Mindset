import { useEffect, useState } from 'react';

type TokenResult = { access_token?: string; error?: string };
type TokenClient = { requestAccessToken: (options: { prompt: string }) => void };
type GoogleIdentity = { accounts: { oauth2: {
  initTokenClient: (options: {
    client_id: string;
    scope: string;
    callback: (result: TokenResult) => void;
    error_callback: () => void;
  }) => TokenClient;
} } };
type BusyPeriod = { start: string; end: string };

const clientId = import.meta.env.VITE_CLEARSPACE_GOOGLE_CLIENT_ID?.trim();
const scope = 'https://www.googleapis.com/auth/calendar.freebusy';

export function ClearspaceAvailability({ onUse }: { onUse: (summary: string) => void }) {
  const [google, setGoogle] = useState<GoogleIdentity>();
  const [date, setDate] = useState('');
  const [result, setResult] = useState('');
  const [state, setState] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!clientId) return;
    const readIdentity = () => (window as Window & { google?: GoogleIdentity }).google;
    if (readIdentity()) {
      setGoogle(readIdentity());
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.onload = () => setGoogle(readIdentity());
    script.onerror = () => setState('Google sign-in could not load.');
    document.head.append(script);
    return () => script.remove();
  }, []);

  function check() {
    if (!google || !date || !clientId) return;
    const start = new Date(date + 'T00:00:00');
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    setBusy(true);
    setResult('');
    setState('Waiting for Google Calendar…');
    const fail = (message: string) => { setState(message); setBusy(false); };
    try {
      google.accounts.oauth2.initTokenClient({
        client_id: clientId,
        scope,
        error_callback: () => fail('Google Calendar access was cancelled or blocked.'),
        callback: async ({ access_token }) => {
          if (!access_token) return fail('Google Calendar access was not granted.');
          try {
            const response = await fetch('https://www.googleapis.com/calendar/v3/freeBusy', {
              method: 'POST',
              headers: { Authorization: 'Bearer ' + access_token, 'Content-Type': 'application/json' },
              body: JSON.stringify({ timeMin: start.toISOString(), timeMax: end.toISOString(), items: [{ id: 'primary' }] }),
              signal: AbortSignal.timeout(10_000),
            });
            if (!response.ok) throw new Error('Calendar request failed');
            const data = await response.json();
            const calendar = data.calendars?.primary;
            if (!Array.isArray(calendar?.busy) || calendar.errors?.length) throw new Error('Availability unavailable');
            const format = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
            const periods = (calendar.busy as BusyPeriod[]).map(period =>
              format.format(new Date(period.start)) + '–' + format.format(new Date(period.end))
            );
            const summary = 'Primary calendar for ' + date + ' (' + Intl.DateTimeFormat().resolvedOptions().timeZone + '): ' +
              (periods.length ? 'busy ' + periods.join(', ') : 'no busy periods recorded.');
            setResult(summary);
            setState('');
            setBusy(false);
          } catch {
            fail('Could not read availability. Check Calendar access and try again.');
          }
        },
      }).requestAccessToken({ prompt: '' });
    } catch {
      fail('Google Calendar sign-in could not start.');
    }
  }

  return (
    <section className="iron-card space-y-3 p-4" aria-labelledby="clearspace-calendar-title">
      <h3 id="clearspace-calendar-title" className="font-display text-lg">Calendar availability</h3>
      {!clientId ? <p className="text-sm">Google Calendar needs to be connected by the site administrator.</p> : <>
        <label className="block text-sm">Date
          <input type="date" disabled={busy} className="iron-surface ml-2 p-2" value={date} onChange={event => { setDate(event.target.value); setResult(''); }} />
        </label>
        <button type="button" disabled={!date || !google || busy} className="iron-btn-secondary px-3 py-2 text-sm disabled:opacity-50" onClick={check}>Check my availability</button>
        {state && <p role="status" className="text-sm">{state}</p>}
        {result && <div className="space-y-2 text-sm">
          <p>{result}</p>
          <button type="button" className="iron-btn-ghost px-3 py-2" onClick={() => onUse(result)}>Add availability to brief</button>
        </div>}
      </>}
    </section>
  );
}
