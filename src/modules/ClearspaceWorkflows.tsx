import { ClearspaceAvailability } from './ClearspaceAvailability';
import { useState } from 'react';
import { ArrowRight, BriefcaseBusiness, CalendarDays, Compass, FileText, MessageSquare, Search } from 'lucide-react';
import type { AgentMode } from '../services/cornermanEngine';
import { loadPersisted, savePersisted } from '../services/integrations';

// Adapted from CorePlatform packages/corebot/workflowCatalogue.js and roles/.
const workflows = {
  personal: [
    { id: 'week', title: 'Plan your week', role: 'Scheduler', icon: CalendarDays, output: 'A realistic schedule with buffers and priorities.', input: 'Commitments, available time and what matters most.', source: 'schedule_review' },
    { id: 'decision', title: 'Work through a decision', role: 'Coaching', icon: Compass, output: 'Options, trade-offs and a next step you can try.', input: 'Your options, priorities and constraints.', source: 'leadership_coaching' },
    { id: 'conversation', title: 'Practise a conversation', role: 'Coaching', icon: MessageSquare, output: 'An opening line, a practice scenario and feedback.', input: 'Who you are speaking to, the situation and the outcome you want.', source: 'sales_call_coaching' },
    { id: 'research', title: 'Compare choices', role: 'Managing Director', icon: Search, output: 'A comparison using the facts you supply, with gaps called out.', input: 'The choices, any source material and your criteria.', source: 'analysis' },
    { id: 'career', title: 'Prepare a career move', role: 'Coaching', icon: BriefcaseBusiness, output: 'A decision brief, evidence of your strengths and a next step.', input: 'Your current situation, candidate roles and what matters in your next move.', source: 'leadership_coaching' },
    { id: 'learning', title: 'Build a learning plan', role: 'Coaching', icon: FileText, output: 'A practice schedule with milestones and a way to check progress.', input: 'The skill, current level, available time and deadline.', source: 'sales_call_coaching' },
    { id: 'appointment', title: 'Prepare for an appointment', role: 'Scheduler', icon: CalendarDays, output: 'A question list, preparation checklist and a calendar-ready next step.', input: 'Purpose, proposed time, time zone and anything you need to bring.', source: 'appointments' },
    { id: 'life-admin', title: 'Organise a personal project', role: 'Managing Director', icon: BriefcaseBusiness, output: 'A checklist, dependencies and a first action for a move, trip or household project.', input: 'Deadline, budget, people involved and known constraints.', source: 'external_operations' },
  ],
  business: [
    { id: 'proposal', title: 'Draft a sales proposal', role: 'Managing Director', icon: FileText, output: 'A proposal outline, evaluation plan and questions for the client.', input: 'Client needs, confirmed pricing and scope.', source: 'proposals' },
    { id: 'followup', title: 'Prepare a meeting follow-up', role: 'Managing Director', icon: MessageSquare, output: 'A summary, draft follow-up and proposed actions.', input: 'Meeting notes, agreed actions and open questions.', source: 'call_followup' },
    { id: 'pipeline', title: 'Review your pipeline', role: 'Managing Director', icon: BriefcaseBusiness, output: 'Stalled deals, overdue actions and priorities for review.', input: 'Reporting period and a summary of your pipeline.', source: 'pipeline_report' },
    { id: 'prospecting', title: 'Prepare a prospecting brief', role: 'Lead Scout', icon: Search, output: 'Qualification criteria, a research checklist and outreach drafts.', input: 'Target sectors, location and your offer.', source: 'prospecting' },
    { id: 'schedule', title: 'Plan work and review schedules', role: 'Scheduler', icon: CalendarDays, output: 'A workload review and proposed changes to deadlines or capacity.', input: 'Current schedule, deadlines and available capacity.', source: 'schedule_review' },
    { id: 'appointments', title: 'Qualify and prepare appointments', role: 'Managing Director', icon: CalendarDays, output: 'A qualification summary, meeting agenda and booking brief.', input: 'Enquiry, criteria, preferred times and time zone.', source: 'appointments' },
    { id: 'nurture', title: 'Plan a lead nurture sequence', role: 'Outreach Campaign', icon: MessageSquare, output: 'An editable sequence brief and follow-up drafts.', input: 'Audience, consent status, offer and reply-handling rules.', source: 'nurture_plan' },
    { id: 'support', title: 'Respond to a customer enquiry', role: 'Customer Service', icon: MessageSquare, output: 'A reply draft, missing information and escalation points.', input: 'Enquiry and verified policy or account facts.', source: 'customer_support' },
    { id: 'renewals', title: 'Prepare a renewal', role: 'Customer Success', icon: BriefcaseBusiness, output: 'A retention plan, renewal talking points and a dated next action.', input: 'Contract dates, customer objectives and evidence of value.', source: 'renewals' },
    { id: 'tender', title: 'Review a tender opportunity', role: 'Tender Bid', icon: FileText, output: 'A bid or no-bid assessment and evidence checklist.', input: 'Tender text, scoring criteria, deadline and verified capabilities.', source: 'tender_bid' },
    { id: 'call-coaching', title: 'Practise a sales call', role: 'Coaching', icon: MessageSquare, output: 'Practice prompts and feedback grounded in a supplied transcript.', input: 'Call notes or transcript and one skill to improve.', source: 'sales_call_coaching' },
    { id: 'leadership', title: 'Work through a leadership decision', role: 'Coaching', icon: Compass, output: 'Decision options, risks and questions to resolve.', input: 'Decision, verified context, constraints and desired outcome.', source: 'leadership_coaching' },
    { id: 'launch', title: 'Prepare launch content', role: 'Managing Director', icon: FileText, output: 'A case-study outline, draft copy and a content update checklist.', input: 'Interview notes, confirmed product changes and approved claims.', source: 'content' },
    { id: 'analysis', title: 'Research and analyse a question', role: 'Managing Director', icon: Search, output: 'An analysis of supplied evidence, caveats and next steps.', input: 'Source material, measurements and the question to answer.', source: 'analysis' },
    { id: 'invoice', title: 'Prepare invoice details', role: 'Accountant', icon: FileText, output: 'A review checklist and proposed invoice line items.', input: 'Verified agreement, delivered work and finance records.', source: 'invoicing' },
    { id: 'software', title: 'Turn feedback into a software brief', role: 'Managing Director', icon: FileText, output: 'Grouped feedback, acceptance criteria and a draft implementation brief.', input: 'User feedback and reproducible issue details.', source: 'development' },
    { id: 'suppliers', title: 'Plan supplier and logistics work', role: 'Managing Director', icon: BriefcaseBusiness, output: 'A supplier plan, document checklist and communication drafts.', input: 'Requirements, supplier information and authorised records.', source: 'external_operations' },
  ],
};

export function ClearspaceWorkspaceHeader({ mode, onMode }: { mode: AgentMode; onMode: (mode: AgentMode) => void }) {
  const options = workflows[mode];
  const roles = [...new Set(options.map(workflow => workflow.role))];
  return (
    <header className="clearspace-workspace-header space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <span className="clearspace-workflow-icon"><Compass size={20} aria-hidden="true" /></span>
          <div>
            <h1 className="font-display text-3xl">Clearspace</h1>
            <p className="mt-1 text-sm">{mode === 'business' ? 'Prepare business decisions, client work and reviewed CRM updates.' : 'Plan your time, work through decisions and prepare for conversations.'}</p>
          </div>
        </div>
        <nav aria-label="Choose Clearspace agent" className="flex flex-wrap gap-2">
          {(['personal', 'business'] as const).map(agent => (
            <button key={agent} type="button" aria-pressed={mode === agent} onClick={() => onMode(agent)}
              className={mode === agent ? 'iron-btn-primary px-3 py-2 text-sm' : 'iron-btn-secondary px-3 py-2 text-sm'}>
              {agent === 'personal' ? 'Personal agent' : 'Business agent'}
            </button>
          ))}
        </nav>
      </div>
      <nav aria-label="Clearspace workspace" className="clearspace-workspace-nav flex flex-wrap gap-2">
        <a href="#clearspace-abilities">What it can do</a>
        <a href="#clearspace-workflows">Choose a workflow</a>
        <a href="#clearspace-conversation">Chat &amp; voice</a>
        <a href="#clearspace-reviewed">Reviewed work</a>
        <a href="#clearspace-plan">Plan &amp; reminder</a>
        {mode === 'business' && <a href="#clearspace-twenty">Twenty CRM</a>}
      </nav>
      <section id="clearspace-abilities" className="iron-surface p-4" aria-labelledby="clearspace-abilities-title">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="clearspace-abilities-title" className="font-display text-lg">Specialist abilities</h2>
          <span className="text-xs">{options.length} workflows ? {roles.length} specialist roles</span>
        </div>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {roles.map(role => (
            <div key={role}>
              <h3 className="text-xs font-semibold">{role}</h3>
              <ul className="mt-1 space-y-1 text-sm">
                {options.filter(workflow => workflow.role === role).map(workflow => (
                  <li key={workflow.id}><a className="underline underline-offset-2" href={'#clearspace-workflow-' + workflow.id}>{workflow.title}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </header>
  );
}

export function ClearspaceWorkflows({ mode, onPrepare }: { mode: AgentMode; onPrepare: (draft: string) => void }) {
  const options = workflows[mode];
  const [selected, setSelected] = useState(options[0].id);
  const [saved, setSaved] = useState<Record<string, string>>(() => loadPersisted('clearspace_briefs_' + mode, {}));
  const [context, setContext] = useState(saved[selected] ?? '');
  const [notice, setNotice] = useState('');
  const active = options.find(workflow => workflow.id === selected) ?? options[0];

  return (
    <section aria-labelledby="clearspace-workflows" className="space-y-4">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="clearspace-workflows" className="font-display text-2xl">{mode === 'personal' ? 'Personal workflows' : 'Business workflows'}</h2>
          <p className="mt-1 text-sm">Choose an outcome to open a specialist brief.</p>
        </div>
        <span className="iron-surface px-3 py-1.5 text-xs">{options.length} workflows</span>
      </header>
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {options.map(({ icon: Icon, ...workflow }, index) => (
          <article key={workflow.id} id={'clearspace-workflow-' + workflow.id} data-tone={index % 4}
            className={`iron-card clearspace-outcome flex flex-col gap-3 p-4 ${selected === workflow.id ? 'clearspace-workflow-selected' : ''}`}>
            <div className="flex items-center gap-2">
              <span className="clearspace-workflow-icon"><Icon size={18} aria-hidden="true" /></span>
              <span className="text-xs font-semibold">{workflow.role}</span>
            </div>
            <div className="flex-1">
              <h3 className="text-base font-semibold">{workflow.title}</h3>
              <p className="mt-1 text-sm leading-relaxed">{workflow.output}</p>
            </div>
            <details className="text-xs">
              <summary className="cursor-pointer font-semibold">Information needed</summary>
              <p className="mt-2 leading-relaxed">{workflow.input}</p>
            </details>
            <button type="button" aria-label={'Open ' + workflow.title} aria-pressed={selected === workflow.id}
              className="iron-btn-secondary flex items-center justify-between gap-2 px-3 py-2 text-sm"
              onClick={() => {
                setSelected(workflow.id);
                setContext(saved[workflow.id] ?? '');
                setNotice('');
                document.getElementById('clearspace-brief')?.focus();
              }}>
              Open brief <ArrowRight size={15} aria-hidden="true" />
            </button>
          </article>
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[13rem_minmax(0,1fr)]">
        <aside className="iron-card p-4">
          <h3 className="font-display text-base">Your specialists</h3>
          <ul className="mt-3 divide-y text-sm">
            {[...new Set(options.map(workflow => workflow.role))].map(role => (
              <li key={role} className={`py-2 ${role === active.role ? 'font-semibold' : ''}`}>{role}</li>
            ))}
          </ul>
        </aside>
      <form className="iron-card space-y-3 p-5" onSubmit={event => {
        event.preventDefault();
        if (!context.trim()) return;
        onPrepare(`Workflow: ${active.title} (${active.source}) · Role: ${active.role} · Requested output: ${active.output} · My context: ${context.trim().replace(/\s+/g, ' ')}. Use the context I supplied. Flag missing information and leave actions as drafts for review.`);
        setNotice('Draft prepared in the conversation below. Review it before sending.');
      }}>
        <div className="flex flex-wrap justify-between gap-2">
          <h3 className="font-display text-lg">{active.title}</h3>
          <span className="text-xs">{active.role}</span>
        </div>
        <label htmlFor="clearspace-brief" className="block text-sm font-medium">Your context</label>
        <p id="clearspace-brief-help" className="text-xs">{active.input}</p>
        <textarea id="clearspace-brief" aria-describedby="clearspace-brief-help" value={context} maxLength={800}
          onChange={event => setContext(event.target.value)} className="iron-surface min-h-24 w-full p-3 text-sm" />
        <div className="flex flex-wrap gap-2">
          <button disabled={!context.trim()} type="submit" className="iron-btn-primary inline-flex items-center gap-2 px-3 py-2 text-sm disabled:opacity-50">
            Prepare request <ArrowRight size={16} />
          </button>
          <button type="button" disabled={!context.trim()} className="iron-btn-secondary px-3 py-2 text-sm disabled:opacity-50" onClick={() => {
            const next = { ...saved, [selected]: context };
            setSaved(next); savePersisted('clearspace_briefs_' + mode, next); setNotice('Brief saved on this device.');
          }}>Save brief</button>
          {saved[selected] && <button type="button" className="iron-btn-ghost px-3 py-2 text-sm" onClick={() => {
            const next = { ...saved }; delete next[selected];
            setSaved(next); savePersisted('clearspace_briefs_' + mode, next); setContext(''); setNotice('Saved brief cleared.');
          }}>Clear saved brief</button>}
        </div>
        {notice && <p role="status" className="text-sm">{notice}</p>}
      </form>
      </div>
      {(['schedule_review', 'appointments'].includes(active.source)) && (
        <ClearspaceAvailability onUse={summary => setContext(previous => [previous, summary].filter(Boolean).join('\n').slice(0, 800))} />
      )}
    </section>
  );
}
