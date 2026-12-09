import { useState } from 'react';

const charities = [
  { name: 'WithYou', about: 'Talk online with a trained recovery worker about alcohol or drugs.', action: 'Chat with a recovery worker', support: 'https://www.wearewithyou.org.uk/find-support/talk-to-a-trained-recovery-worker', donate: 'https://www.wearewithyou.org.uk/get-involved/make-a-donation' },
  { name: 'Adfam', about: 'Information and support for families and friends affected by someone else’s substance use.', action: 'Find family support', support: 'https://adfam.org.uk/', donate: 'https://cafdonate.cafonline.org/393#!/DonationDetails%23%2FDonationDetails' },
  { name: 'Alcohol Change UK', about: 'Explore drinking concerns, treatment options and ways to ask for help.', action: 'Explore alcohol support', support: 'https://alcoholchange.org.uk/help-and-support/get-help-now', donate: 'https://alcoholchange.org.uk/get-involved/donate' },
];
const guides: { file: string; title: string; section: string; tags: string[]; description?: string; web?: boolean }[] = [
  { file: 'ironclad-1', title: 'Habit Rewiring Manual', section: 'Recovery and habits', tags: ["Habits","Triggers"] },
  { file: 'ironclad-2', title: 'Bet-Free Blueprint', section: 'Recovery and habits', tags: ["Gambling","Habits"] },
  { file: 'ironclad-3', title: 'Smoke and Vape Exit Playbook', section: 'Recovery and habits', tags: ["Smoking","Vaping"] },
  { file: 'ironclad-4', title: 'Clean and Clear: The First 90 Days', section: 'Recovery and habits', tags: ["Drug recovery","Early recovery"] },
  { file: 'ironclad-5', title: 'The Cook’s Brain Fuel Bible', section: 'Everyday wellbeing', tags: ["Nutrition","Cooking"] },
  { file: 'ironclad-6', title: '3 AM Sleep and Burnout Reset', section: 'Everyday wellbeing', tags: ["Sleep","Burnout"] },
  { file: 'ironclad-7', title: 'Move the Iron Training Guide', section: 'Everyday wellbeing', tags: ["Movement","Training"] },
  { file: 'ironclad-8', title: 'UK Sober Social Matchday Manual', section: 'Family and social life', tags: ["Alcohol-free","Football"] },
  { file: 'ironclad-9', title: 'In Their Corner Family Guide', section: 'Family and social life', tags: ["Family","Recovery support"] },
  { file: 'ironclad-10', title: 'UK Workplace Leaders Playbook', section: 'Workplace wellbeing', tags: ["Leadership","Workplace"] },
  { file: 'ironclad-11', title: '30-Day Team Reset Challenge', section: 'Workplace wellbeing', tags: ["Teams","Workplace"] },
  { file: 'asking-for-help', section: 'Recovery and habits', tags: ['Alcohol-free', 'Drug recovery'], web: true, title: 'Asking for help', description: 'What to say when you first contact a GP or a local alcohol or drug service.' },
  { file: 'difficult-moments', section: 'Recovery and habits', tags: ['Triggers', 'Worksheet'], web: true, title: 'My plan for a difficult moment', description: 'A one-page worksheet for spotting a trigger, choosing a next step and asking someone to stay in touch.' },
  { file: 'supporting-someone', section: 'Family and social life', tags: ['Family', 'Recovery support'], web: true, title: 'When someone you love is struggling', description: 'Ways to open a conversation, offer practical help and find support for yourself.' },
  { file: 'mind-management', section: 'Recovery and habits', tags: ['Alcohol-free', 'Habits'], title: 'The Mind Management Playbook', description: 'The original 14-page Ironclad manual on sobriety, impulse control, nutrition and resilience.' },
];

export function InformationLibrary() {
  const [query, setQuery] = useState('');
  const search = query.trim().toLowerCase();
  const matches = guides.filter(guide =>
    [guide.title, guide.section, guide.description, ...guide.tags].join(' ').toLowerCase().includes(search)
  );
  const sections = [...new Set(matches.map(guide => guide.section))];
  const base = import.meta.env.BASE_URL + 'guides/';
  return <section aria-labelledby="library-title" className="space-y-6">
    <header>
      <h1 id="library-title" className="font-display text-4xl">Information library</h1>
      <p className="mt-2 text-sm">Read or download guides on recovery, everyday wellbeing, and supporting others.</p>
    </header>
    <label className="block max-w-md text-sm font-medium">
      Search guides or tags
      <input type="search" value={query} onChange={event => setQuery(event.target.value)}
        placeholder="Try sleep, family or gambling" className="iron-surface mt-2 block w-full px-3 py-2" />
    </label>
    {!matches.length && <p role="status">No guides match your search.</p>}
    {sections.map(section => <section key={section} aria-label={section} className="space-y-3">
      <h2 className="font-display text-2xl">{section}</h2>
      <div className="grid gap-4 md:grid-cols-2">
        {matches.filter(guide => guide.section === section).map(guide => <article key={guide.file} className="iron-card p-5 flex flex-col gap-3">
          <h3 className="font-display text-xl">{guide.title}</h3>
          {guide.description && <p className="text-sm">{guide.description}</p>}
          <ul aria-label="Tags" className="flex flex-wrap gap-2 text-xs">
            {guide.tags.map(tag => <li key={tag} className="iron-surface px-2 py-1">{tag}</li>)}
          </ul>
          <div className="mt-auto flex items-center gap-4 flex-wrap">
            <a className="iron-btn-primary px-3 py-2 text-sm" href={base + guide.file + '.pdf'} download aria-label={'Download ' + guide.title + ' as a PDF'}>Download PDF</a>
            <a className="text-sm underline" href={base + guide.file + (guide.web ? '.html' : '.pdf')} aria-label={'Read ' + guide.title}>Read guide</a>
          </div>
        </article>)}
      </div>
    </section>)}
    <aside className="iron-surface p-4 text-sm"><strong>Worried about withdrawal?</strong> If you may be dependent on alcohol, get medical advice before stopping suddenly. Call 999 for a seizure, hallucinations or severe shaking during withdrawal. <a className="underline" href="https://www.nhs.uk/live-well/alcohol-advice/alcohol-support/">NHS alcohol support</a></aside>
    <section aria-labelledby="charities-title" className="space-y-3">
      <h2 id="charities-title" className="font-display text-2xl">UK charities and support</h2>
      <p className="text-sm">Find help for yourself or someone close to you. If you choose to give, each donation link takes you to the charity or its fundraising provider.</p>
      <div className="grid gap-4 md:grid-cols-3">
        {charities.map(charity => <article key={charity.name} className="iron-card p-5 flex flex-col gap-3">
          <h3 className="font-display text-lg">{charity.name}</h3>
          <p className="text-sm flex-1">{charity.about}</p>
          <a className="text-sm underline" href={charity.support}>{charity.action}</a>
          <a className="text-sm underline" href={charity.donate}>Donate to {charity.name}</a>
        </article>)}
      </div>
    </section>
  </section>;
}
