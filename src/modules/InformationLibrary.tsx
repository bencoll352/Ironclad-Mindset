import {
  Activity, BookOpen, Brain, Briefcase, CircleHelp, ClipboardList, Download,
  Dumbbell, FlaskConical, HeartHandshake, Moon, Shield,
  Trophy, Users, Utensils, Wind, Zap,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';

const STADIUM_AND_PUB_SWAPS = [
  {
    name: 'Guinness 0.0% Draught / Can',
    type: 'Nitrogen stout (0.0% ABV)',
    whereToFind:
      'London Stadium, Emirates, Spurs, plus 3,500+ UK pubs & supermarkets',
    chefVerdict:
      'Same ruby-black pour, creamy head, and roasted barley character as standard Guinness, with only 75 kcal a pint.',
  },
  {
    name: 'Lucky Saint 0.5% Unfiltered Lager',
    type: 'Bavarian pilsner style',
    whereToFind:
      'On draught in 1,000+ UK pubs (Mitchells & Butlers, Greene King, Young’s)',
    chefVerdict:
      'Crisp biscuit malt body and citrus hop finish—a proper draught pint for a 3pm kick-off.',
  },
  {
    name: 'Mash Gang “Chug” & “Stoop”',
    type: 'UK craft hazy pale ale (0.5% ABV)',
    whereToFind:
      'Independent craft bars, Club Soda Covent Garden, Waitrose & online',
    chefVerdict:
      'Bright Citra and Mosaic hop aroma that satisfies craft beer fans immediately.',
  },
  {
    name: 'Premier League & UK stadium concourses',
    type: 'Matchday tactic',
    whereToFind:
      'London Stadium, Villa Park, Emirates, Portman Road & fan zones',
    chefVerdict:
      'Ask bar staff for Guinness 0.0 or Heineken 0.0 poured into a standard stadium cup—zero fuss in the stands.',
  },
];

const charities = [
  { name: 'WithYou', about: 'Talk online with a trained recovery worker about alcohol or drugs.', action: 'Chat with a recovery worker', support: 'https://www.wearewithyou.org.uk/find-support/talk-to-a-trained-recovery-worker', donate: 'https://www.wearewithyou.org.uk/get-involved/make-a-donation' },
  { name: 'Adfam', about: 'Information and support for families and friends affected by someone else’s substance use.', action: 'Find family support', support: 'https://adfam.org.uk/', donate: 'https://cafdonate.cafonline.org/393#!/DonationDetails%23%2FDonationDetails' },
  { name: 'Alcohol Change UK', about: 'Explore drinking concerns, treatment options and ways to ask for help.', action: 'Explore alcohol support', support: 'https://alcoholchange.org.uk/help-and-support/get-help-now', donate: 'https://alcoholchange.org.uk/get-involved/donate' },
];
const sectionStyles = {
  'Recovery and habits': { icon: Brain, tone: 'claret' },
  'Nutrition and fuel': { icon: Utensils, tone: 'gold' },
  'Workout routines': { icon: Dumbbell, tone: 'blue' },
  'Everyday wellbeing': { icon: Activity, tone: 'blue' },
  'Family and social life': { icon: Users, tone: 'rose' },
  'Workplace wellbeing': { icon: Briefcase, tone: 'slate' },
  'Football and matchdays': { icon: Trophy, tone: 'green' },
} as const;

const guideIcons = {
  'ironclad-1': Brain, 'ironclad-2': Shield, 'ironclad-3': Wind, 'ironclad-4': Activity,
  'ironclad-5': Utensils, 'ironclad-6': Moon, 'ironclad-7': Dumbbell, 'ironclad-8': Trophy,
  'ironclad-9': Users, 'ironclad-10': Briefcase, 'ironclad-11': ClipboardList,
  'ironclad-12': Zap, 'ironclad-13': Shield, 'ironclad-14': FlaskConical, 'ironclad-15': Dumbbell,
  'ironclad-g1': Dumbbell, 'ironclad-g2': Dumbbell, 'ironclad-g3': Activity,
  'ironclad-g4': Zap, 'ironclad-g5': Activity, 'ironclad-h1': Zap, 'ironclad-h2': Wind,
  'ironclad-h3': Dumbbell, 'ironclad-h4': Activity, 'ironclad-h5': Moon,
  'asking-for-help': CircleHelp, 'difficult-moments': ClipboardList,
  'supporting-someone': HeartHandshake, 'mind-management': BookOpen,
};

const guides: { file: keyof typeof guideIcons; title: string; section: keyof typeof sectionStyles; tags: string[]; description?: string; web?: boolean }[] = [
  { file: 'ironclad-1', title: 'Habit Rewiring Manual', section: 'Recovery and habits', tags: ["Habits","Triggers"] },
  { file: 'ironclad-2', title: 'Bet-Free Blueprint', section: 'Recovery and habits', tags: ["Gambling","Habits"] },
  { file: 'ironclad-3', title: 'Smoke and Vape Exit Playbook', section: 'Recovery and habits', tags: ["Smoking","Vaping"] },
  { file: 'ironclad-4', title: 'Clean and Clear: The First 90 Days', section: 'Recovery and habits', tags: ["Drug recovery","Early recovery"] },
  { file: 'ironclad-5', title: 'The Cook’s Brain Fuel Bible', section: 'Nutrition and fuel', tags: ["Nutrition","Cooking"] },
  { file: 'ironclad-6', title: '3 AM Sleep and Burnout Reset', section: 'Everyday wellbeing', tags: ["Sleep","Burnout"] },
  { file: 'ironclad-7', title: 'Move the Iron Training Guide', section: 'Everyday wellbeing', tags: ["Movement","Training"] },
  { file: 'ironclad-8', title: 'UK Sober Social Matchday Manual', section: 'Football and matchdays', tags: ["Alcohol-free","Football"] },
  { file: 'ironclad-9', title: 'In Their Corner Family Guide', section: 'Family and social life', tags: ["Family","Recovery support"] },
  { file: 'ironclad-10', title: 'UK Workplace Leaders Playbook', section: 'Workplace wellbeing', tags: ["Leadership","Workplace"] },
  { file: 'ironclad-11', title: '30-Day Team Reset Challenge', section: 'Workplace wellbeing', tags: ["Teams","Workplace"] },
  { file: 'ironclad-12', title: 'B Vitamins, Brain and Energy', section: 'Nutrition and fuel', tags: ['B vitamins', 'Energy', 'Nutrition'], description: 'A guide to B vitamins and their role in the body.' },
  { file: 'ironclad-13', title: 'Vitamins A, C and D', section: 'Nutrition and fuel', tags: ['Vitamins', 'Mood', 'Immunity'], description: 'An overview of vitamins A, C and D, with food sources.' },
  { file: 'ironclad-14', title: 'Magnesium, Zinc and Iron', section: 'Nutrition and fuel', tags: ['Minerals', 'Magnesium', 'Zinc', 'Iron'], description: 'A guide to three minerals and the foods that provide them.' },
  { file: 'ironclad-15', title: 'Protein and Fuel Rebuilding Guide', section: 'Nutrition and fuel', tags: ['Protein', 'Meals', 'Nutrition'], description: 'Practical ways to plan meals with protein and fuel.' },
  { file: 'ironclad-g1', title: 'Full-Body Machine Starter', section: 'Workout routines', tags: ['Gym', 'Machines', 'Strength'] },
  { file: 'ironclad-g2', title: 'Upper-Body Push and Pull Strength', section: 'Workout routines', tags: ['Gym', 'Upper body', 'Strength'] },
  { file: 'ironclad-g3', title: 'Lower-Body and Core Power', section: 'Workout routines', tags: ['Gym', 'Lower body', 'Core'] },
  { file: 'ironclad-g4', title: '30-Minute Stress Burn Conditioning', section: 'Workout routines', tags: ['Gym', 'Conditioning', '30 minutes'] },
  { file: 'ironclad-g5', title: 'Active Recovery and Incline Walk', section: 'Workout routines', tags: ['Gym', 'Walking', 'Active recovery'] },
  { file: 'ironclad-h1', title: '20-Minute Craving Reset Circuit', section: 'Workout routines', tags: ['Home', 'Circuit', '20 minutes'] },
  { file: 'ironclad-h2', title: 'Morning Clarity Flow', section: 'Workout routines', tags: ['Home', 'Morning', 'Mobility'] },
  { file: 'ironclad-h3', title: 'Full-Body Strength Foundations', section: 'Workout routines', tags: ['Home', 'Full body', 'Strength'] },
  { file: 'ironclad-h4', title: 'Low-Impact, Joint-Friendly Cardio', section: 'Workout routines', tags: ['Home', 'Low impact', 'Cardio'] },
  { file: 'ironclad-h5', title: 'Evening Decompression and Core', section: 'Workout routines', tags: ['Home', 'Evening', 'Core'] },
  { file: 'asking-for-help', section: 'Recovery and habits', tags: ['Alcohol-free', 'Drug recovery'], web: true, title: 'Asking for help', description: 'What to say when you first contact a GP or a local alcohol or drug service.' },
  { file: 'difficult-moments', section: 'Recovery and habits', tags: ['Triggers', 'Worksheet'], web: true, title: 'My plan for a difficult moment', description: 'A one-page worksheet for spotting a trigger, choosing a next step and asking someone to stay in touch.' },
  { file: 'supporting-someone', section: 'Family and social life', tags: ['Family', 'Recovery support'], web: true, title: 'When someone you love is struggling', description: 'Ways to open a conversation, offer practical help and find support for yourself.' },
  { file: 'mind-management', section: 'Recovery and habits', tags: ['Alcohol-free', 'Habits'], title: 'The Mind Management Playbook', description: 'The original 14-page Ironclad manual on sobriety, impulse control, nutrition and resilience.' },
];

type Guide = (typeof guides)[number];

const guideFeatureImages: Partial<
  Record<keyof typeof guideIcons, { src: string; alt: string; quote: string }>
> = {
  'ironclad-h1': {
    src: 'images/move-home-workout.jpg',
    alt: 'Sunlit at-home workout setup with charcoal exercise mat, foam roller, water bottle, towel, and kettlebell',
    quote: '“Burn off the post-shift static before it turns into a habit.”',
  },
  'ironclad-6': {
    src: 'images/sleep-calm-bedroom.jpg',
    alt: 'Calm bedroom in soft evening light with a warm bedside lamp, open book, and mug of tea',
    quote: '“Rest is part of the work—quiet the room and let tomorrow start fresh.”',
  },
  'ironclad-h5': {
    src: 'images/sleep-evening-reset.jpg',
    alt: 'Calm evening wind-down bedside scene with steaming chamomile tea, open book, and warm lamp',
    quote: '“Drop the weight of the day before your head hits the pillow.”',
  },
};

export function GuideDownloadPanel({
  section,
  items = guides.filter(guide => guide.section === section),
  children,
}: {
  section: keyof typeof sectionStyles;
  items?: Guide[];
  children?: ReactNode;
}) {
  const base = import.meta.env.BASE_URL + 'guides/';
  const groups = section === 'Workout routines'
    ? ['Gym', 'Home'].map(setting => ({
        label: setting + ' routines',
        items: items.filter(guide => guide.tags.includes(setting)),
      })).filter(group => group.items.length)
    : [{ label: '', items }];
  const { icon: SectionIcon, tone } = sectionStyles[section];
  return <section aria-label={section} data-tone={tone} className="resource-panel space-y-4 p-4 sm:p-5">
    <header className="flex items-center gap-3">
      <span className="resource-icon"><SectionIcon size={22} aria-hidden="true" /></span>
      <h2 className="font-display text-2xl">{section}</h2>
      <span className="ml-auto whitespace-nowrap text-xs">{items.length} {items.length === 1 ? 'guide' : 'guides'}</span>
    </header>
    {groups.map(group => (
      <div key={group.label} className="space-y-3">
        {group.label && <h3 className="font-display text-lg">{group.label}</h3>}
        <div className="grid gap-3 lg:grid-cols-2">
          {group.items.map(guide => {
            const Icon = guideIcons[guide.file];
            const featureImage = guideFeatureImages[guide.file];
            return <article key={guide.file} className="iron-card p-4 flex flex-col gap-3">
              {featureImage && (
                <div className="aspect-video w-full rounded-2xl overflow-hidden shadow-sm border border-black/5 [.night-shift_&]:border-white/10 relative bg-[#F8FAFC]">
                  <img
                    src={import.meta.env.BASE_URL + featureImage.src}
                    alt={featureImage.alt}
                    decoding="async"
                    className="w-full h-full object-cover object-right-bottom"
                    loading="lazy"
                  />
                  <p className="pointer-events-none absolute top-2.5 left-2.5 max-w-[78%] rounded-xl bg-[#121518]/60 backdrop-blur-sm px-2.5 py-1.5 text-[11px] sm:text-xs italic leading-snug text-white/95">
                    {featureImage.quote}
                  </p>
                </div>
              )}
              <div className="flex items-start gap-3">
                <span className="resource-icon resource-icon-small"><Icon size={18} aria-hidden="true" /></span>
                <div>
                  <h3 className="font-display text-lg">{guide.title}</h3>
                  {guide.description && <p className="mt-1 text-sm">{guide.description}</p>}
                </div>
              </div>
              <ul aria-label="Tags" className="flex flex-wrap gap-2 text-xs">
                {guide.tags.map(tag => <li key={tag} className="iron-surface px-2 py-1">{tag}</li>)}
              </ul>
              <div className="mt-auto flex items-center gap-4 flex-wrap">
                <a className="iron-btn-primary inline-flex items-center gap-2 px-3 py-2 text-sm" href={base + guide.file + '.pdf'} download aria-label={'Download ' + guide.title + ' as a PDF'}><Download size={15} aria-hidden="true" />Download PDF</a>
                <a className="text-sm underline" href={base + guide.file + (guide.web ? '.html' : '.pdf')} aria-label={'Read ' + guide.title}>Read guide</a>
              </div>
            </article>;
          })}
        </div>
      </div>
    ))}
    {children}
  </section>;
}

export function InformationLibrary() {
  const [query, setQuery] = useState('');
  const search = query.trim().toLowerCase();
  const matches = guides.filter(guide =>
    [guide.title, guide.section, guide.description, ...guide.tags].join(' ').toLowerCase().includes(search)
  );
  const sections = (Object.keys(sectionStyles) as Array<keyof typeof sectionStyles>)
    .filter(section => matches.some(guide => guide.section === section));
  return <section aria-labelledby="library-title" className="space-y-6">
    <header className="space-y-4">
      <div>
        <h1 id="library-title" className="font-display text-4xl">Guides and downloads</h1>
        <p className="mt-2 text-sm">Read or download guides on recovery, everyday wellbeing, and supporting others.</p>
      </div>
      <div className="max-w-2xl mb-4">
        <div className="aspect-video w-full rounded-2xl overflow-hidden shadow-sm border border-black/5 [.night-shift_&]:border-white/10 relative bg-[#F8FAFC]">
          <img
            src={import.meta.env.BASE_URL + 'images/resources-notebooks.jpg'}
            alt="Neatly stacked linen notebooks, pen, and coffee mug in morning daylight"
            decoding="async"
            loading="lazy"
            className="w-full h-full object-cover object-right-bottom"
          />
          <p className="pointer-events-none absolute top-2.5 left-2.5 max-w-[78%] sm:max-w-[68%] rounded-xl bg-[#121518]/60 backdrop-blur-sm px-3 py-1.5 text-[11px] sm:text-xs italic leading-snug text-white/95">
            “Write it down, clear your head, and keep a simple plan ready for tough moments.”
          </p>
        </div>
      </div>
    </header>
    <label className="block max-w-md text-sm font-medium">
      Search guides or tags
      <input type="search" value={query} onChange={event => setQuery(event.target.value)}
        placeholder="Try sleep, family or gambling" className="iron-surface mt-2 block w-full px-3 py-2" />
    </label>
    {!search && (
      <section aria-label="Featured Evening Reset" className="iron-card p-4 sm:p-5 grid gap-5 md:grid-cols-12 items-center mb-6">
        <div className="md:col-span-6 max-w-2xl w-full">
          <div className="aspect-video w-full rounded-2xl overflow-hidden shadow-sm border border-black/5 [.night-shift_&]:border-white/10 relative bg-[#F8FAFC]">
            <img
              src={import.meta.env.BASE_URL + 'images/sleep-calm-bedroom.jpg'}
              alt="Calm bedroom in soft evening light with a warm bedside lamp, open book, and mug of tea"
              decoding="async"
              className="w-full h-full object-cover object-right-bottom"
              loading="lazy"
            />
            <p className="pointer-events-none absolute top-2.5 left-2.5 max-w-[78%] rounded-xl bg-[#121518]/60 backdrop-blur-sm px-2.5 py-1.5 text-[11px] sm:text-xs italic leading-snug text-white/95">
              “Rest is part of the work—turn the light down, slow your breathing, and let tomorrow start fresh.”
            </p>
          </div>
        </div>
        <div className="md:col-span-6 space-y-2.5">
          <h2 className="font-display text-xl font-semibold">Sleep, Burnout &amp; Evening Reset</h2>
          <p className="text-sm text-[#475569]">
            Unwind after late shifts with practical 3:00 AM reset tools and a 15-minute evening decompression routine.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <a
              className="iron-btn-primary inline-flex items-center gap-2 px-3 py-2 text-sm"
              href={import.meta.env.BASE_URL + 'guides/ironclad-6.pdf'}
              download
            >
              <Download size={15} aria-hidden="true" />
              3 AM Sleep Reset PDF
            </a>
            <a
              className="iron-btn-secondary inline-flex items-center gap-2 px-3 py-2 text-sm"
              href={import.meta.env.BASE_URL + 'guides/ironclad-h5.pdf'}
              download
            >
              <Download size={15} aria-hidden="true" />
              Evening Core Reset PDF
            </a>
          </div>
        </div>
      </section>
    )}
    {!matches.length && <p role="status">No guides match your search.</p>}
    {sections.map(section => {
      const items = matches.filter(guide => guide.section === section);
      return <GuideDownloadPanel key={section} section={section} items={items}>
    {section === 'Football and matchdays' && (

      <section className="iron-surface p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-semibold text-[#7A263A] flex items-center gap-1.5">
              Matchday
            </span>
            <h3 className="font-display text-xl font-semibold text-[#121518] mt-0.5">
              Sober matchday &amp; top UK 0.0% swaps
            </h3>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {STADIUM_AND_PUB_SWAPS.map((swap, idx) => (
            <div
              key={idx}
              className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-2 flex flex-col justify-between"
            >
              <div className="space-y-1.5">
                <span className="text-[11px] font-medium text-[#7A263A] block">
                  {swap.type}
                </span>
                <h3 className="font-display text-base font-semibold text-[#121518]">
                  {swap.name}
                </h3>
                <p className="text-xs text-[#334155] leading-relaxed">
                  {swap.chefVerdict}
                </p>
              </div>
              <div className="pt-2 border-t border-[#E2E8F0] text-xs text-[#121518]">
                <strong className="text-[#7A263A]">Where to find: </strong>
                {swap.whereToFind}
              </div>
            </div>
          ))}
        </div>

      </section>
    )}
    </GuideDownloadPanel>;})}
    <aside className="iron-surface p-4 text-sm"><strong>Worried about withdrawal?</strong> If you may be dependent on alcohol, get medical advice before stopping suddenly. Call 999 for a seizure, hallucinations or severe shaking during withdrawal. <a className="underline" href="https://www.nhs.uk/live-well/alcohol-advice/alcohol-support/">NHS alcohol support</a></aside>
    <section aria-labelledby="charities-title" data-tone="green" className="resource-panel space-y-3 p-4 sm:p-5">
      <h2 id="charities-title" className="font-display text-2xl flex items-center gap-3"><span className="resource-icon"><HeartHandshake size={22} aria-hidden="true" /></span>UK charities and support</h2>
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
