const charities = [
  { name: 'WithYou', about: 'Talk online with a trained recovery worker about alcohol or drugs.', action: 'Chat with a recovery worker', support: 'https://www.wearewithyou.org.uk/find-support/talk-to-a-trained-recovery-worker', donate: 'https://www.wearewithyou.org.uk/get-involved/make-a-donation' },
  { name: 'Adfam', about: 'Information and support for families and friends affected by someone else’s substance use.', action: 'Find family support', support: 'https://adfam.org.uk/', donate: 'https://cafdonate.cafonline.org/393#!/DonationDetails%23%2FDonationDetails' },
  { name: 'Alcohol Change UK', about: 'Explore drinking concerns, treatment options and ways to ask for help.', action: 'Explore alcohol support', support: 'https://alcoholchange.org.uk/help-and-support/get-help-now', donate: 'https://alcoholchange.org.uk/get-involved/donate' },
];
const guides = [
  { file: 'asking-for-help', title: 'Asking for help', description: 'What to say when you first contact a GP or a local alcohol or drug service.' },
  { file: 'difficult-moments', title: 'My plan for a difficult moment', description: 'A one-page worksheet for spotting a trigger, choosing a next step and asking someone to stay in touch.' },
  { file: 'supporting-someone', title: 'When someone you love is struggling', description: 'Ways to open a conversation, offer practical help and find support for yourself.' },
  { file: 'mind-management', title: 'The Mind Management Playbook', description: 'The original 14-page Ironclad manual on sobriety, impulse control, nutrition and resilience.' },
];

export function InformationLibrary() {
  const base = import.meta.env.BASE_URL + 'guides/';
  return <section aria-labelledby="library-title" className="space-y-6">
    <header>
      <h1 id="library-title" className="font-display text-4xl">Information library</h1>
      <p className="mt-2 text-sm">For anyone worried about alcohol or drugs, and the people who care about them. Read a guide here or save a copy for later.</p>
    </header>
    <div className="grid gap-4 md:grid-cols-2">
      {guides.map(guide => <article key={guide.file} className="iron-card p-5 flex flex-col gap-3">
        <h2 className="font-display text-xl">{guide.title}</h2>
        <p className="text-sm flex-1">{guide.description}</p>
        <div className="flex items-center gap-4 flex-wrap">
          <a className="iron-btn-primary px-3 py-2 text-sm" href={base + guide.file + '.pdf'} download aria-label={'Download ' + guide.title + ' as a PDF'}>Download PDF</a>
          <a className="text-sm underline" href={base + guide.file + (guide.file === 'mind-management' ? '.pdf' : '.html')} aria-label={'Read ' + guide.title}>Read guide</a>
        </div>
      </article>)}
    </div>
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
