import { useState } from 'react';
import type { AgentMode } from '../services/cornermanEngine';
import { loadPersisted, savePersisted } from '../services/integrations';

const emptyPlan = { outcome: '', action: '', date: '', time: '09:00' };

export function ClearspacePlan({ mode }: { mode: AgentMode }) {
  const key = 'clearspace_plan_' + mode;
  const [plan, setPlan] = useState(() => loadPersisted(key, emptyPlan));
  const [notice, setNotice] = useState('');

  function exportReminder() {
    const now = new Date().toISOString().replace(/[-:]|\.\d{3}/g, '');
    const start = (plan.date + 'T' + plan.time + '00').replace(/[-:]/g, '');
    const escape = (value: string) => value.replaceAll('\\', '\\\\').replaceAll('\n', '\\n').replaceAll(',', '\\,').replaceAll(';', '\\;');
    const calendar = [
      'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Ironclad//Clearspace//EN',
      'BEGIN:VEVENT', 'UID:' + crypto.randomUUID() + '@clearspace',
      'DTSTAMP:' + now, 'DTSTART:' + start,
      'SUMMARY:' + escape(plan.action), 'DESCRIPTION:' + escape(plan.outcome),
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT15M', 'DESCRIPTION:Clearspace reminder', 'END:VALARM',
      'END:VEVENT', 'END:VCALENDAR', '',
    ].join('\r\n');
    const url = URL.createObjectURL(new Blob([calendar], { type: 'text/calendar' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'clearspace-' + mode + '-reminder.ics';
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setNotice('Open the calendar file to add the reminder.');
  }

  return (
    <form className="iron-card space-y-4 p-5" onSubmit={event => {
      event.preventDefault();
      savePersisted(key, plan);
      setNotice('Plan saved on this device.');
    }}>
      <h2 className="font-display text-xl">{mode === 'business' ? 'Business plan' : 'Personal plan'}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="text-sm">Outcome
          <textarea aria-label="Outcome" className="iron-surface mt-1 block w-full p-2" value={plan.outcome} maxLength={1000}
            onChange={event => setPlan({ ...plan, outcome: event.target.value })} />
        </label>
        <label className="text-sm">Next action
          <textarea aria-label="Next action" className="iron-surface mt-1 block w-full p-2" value={plan.action} maxLength={300}
            onChange={event => setPlan({ ...plan, action: event.target.value })} />
        </label>
        <label className="text-sm">Reminder date
          <input type="date" className="iron-surface mt-1 block p-2" value={plan.date}
            onChange={event => setPlan({ ...plan, date: event.target.value })} />
        </label>
        <label className="text-sm">Reminder time
          <input type="time" className="iron-surface mt-1 block p-2" value={plan.time}
            onChange={event => setPlan({ ...plan, time: event.target.value })} />
        </label>
      </div>
      <p className="text-sm">Your plan stays on this device. Calendar reminders use your calendar’s local time.</p>
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="iron-btn-primary px-3 py-2 text-sm">Save plan</button>
        <button type="button" disabled={!plan.action.trim() || !plan.date || !plan.time}
          onClick={exportReminder} className="iron-btn-secondary px-3 py-2 text-sm disabled:opacity-50">Download calendar reminder</button>
        <button type="button" className="iron-btn-ghost px-3 py-2 text-sm" onClick={() => {
          savePersisted(key, emptyPlan);
          setPlan(emptyPlan);
          setNotice('Plan cleared.');
        }}>Clear plan</button>
      </div>
      <p role="status" className="text-sm">{notice}</p>
    </form>
  );
}
