import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Briefcase,
  ChevronDown,
  ChevronRight,
  Clock,
  MapPin,
  Play,
  Star,
  X,
} from 'lucide-react';
import type {
  ActiveModal,
  CandidateProfile,
  Company,
  Job,
  JobFilters,
  PageRoute,
} from '../types';
import { FAQ_ITEMS, REGIONS } from '../data/mockData';
import { CategoryIconBox, CompanyLogo, JobCoverGraphic } from '../components/BrandAssets';

interface HomePageProps {
  jobs: Job[];
  profiles: CandidateProfile[];
  companies: Company[];
  savedJobIds: string[];
  onToggleSave: (jobId: string) => void;
  onSelectPlan: (planTitle: string) => void;
  onPostJob: () => void;
  navigate: (route: PageRoute, opts?: { jobId?: string; filters?: Partial<JobFilters> }) => void;
  openModal: (modal: ActiveModal) => void;
}

const CATEGORY_CARDS = [
  { key: 'marketing', title: 'Marketing & Communication', filter: 'Marketing, communication', count: 156 },
  { key: 'writer', title: 'Sales & Commercial', filter: 'Sales', count: 268 },
  { key: 'director', title: 'Management & Strategy', filter: 'Management', count: 145 },
  { key: 'analyst', title: 'Accounting & Finance', filter: 'Accounting, controlling, finance', count: 236 },
  { key: 'designer', title: 'IT & Software', filter: 'IT, new technologies', count: 312 },
  { key: 'research', title: 'Transport & Logistics', filter: 'Transport, logistics', count: 168 },
  { key: 'hr', title: 'Human Resource', filter: 'HR, training', count: 128 },
];

const TESTIMONIAL_SLIDES = [
  [
    {
      headline: 'The best place to hire',
      quote:
        'We filled four senior engineering and finance positions in Accra in under three weeks. The candidate matching saves our HR team hours every morning.',
      author: 'Kwame Boateng',
      role: 'Head of People, Africashore',
      rating: 5,
      initials: 'KB',
      tint: '#ede9fe',
      text: '#6d28d9',
      avatar: '/src/assets/images/employers_hero_team_1797936532737.jpg',
    },
    {
      headline: 'Quality Talent & Support',
      quote:
        'Clear pricing, responsive local advisors, and strong applicants across Kumasi and Accra. It has become our primary hiring platform for permanent roles.',
      author: 'Abena Mensah',
      role: 'Operations Director, Mountype',
      rating: 4,
      initials: 'AM',
      tint: '#dbeafe',
      text: '#1d4ed8',
      avatar: '/src/assets/images/job_cover_creative_1797936534887.jpg',
    },
  ],
  [
    {
      headline: 'Fastest job search in Ghana',
      quote:
        'I uploaded my CV once, turned on daily email alerts, and landed two interviews within ten days for a Marketing Specialist role in East Legon.',
      author: 'Nii Armah',
      role: 'Digital Marketing Lead',
      rating: 5,
      initials: 'NA',
      tint: '#dcfce7',
      text: '#15803d',
      avatar: '/src/assets/images/job_cover_finance_1797936532909.jpg',
    },
    {
      headline: 'Built for growing teams',
      quote:
        'The Unlimited package lets us recruit across our Accra, Cape Coast, and Sunyani branches with complete visibility into every incoming applicant.',
      author: 'Esi Owusu',
      role: 'Talent Partner, Orion International',
      rating: 5,
      initials: 'EO',
      tint: '#fef3c7',
      text: '#b45309',
      avatar: '/src/assets/images/job_cover_tech_1797936531602.jpg',
    },
  ],
  [
    {
      headline: 'Trusted across Africa',
      quote:
        'Whether hiring locally in Tema or remotely across West Africa, the verified employer experience keeps candidate trust remarkably high.',
      author: 'Kojo Asante',
      role: 'Managing Partner, Africawork',
      rating: 5,
      initials: 'KA',
      tint: '#fce7f3',
      text: '#be185d',
      avatar: '/src/assets/images/about_team_collab_1797936530718.jpg',
    },
    {
      headline: 'Simple, clean & effective',
      quote:
        'Shortlisting anonymized profiles in the CV Library before scheduling interviews streamlined our entire quarterly sales hiring wave.',
      author: 'Akosua Darko',
      role: 'HR Manager, SAT International',
      rating: 5,
      initials: 'AD',
      tint: '#e0e7ff',
      text: '#3730a3',
      avatar: '/src/assets/images/job_cover_creative_1797936534887.jpg',
    },
  ],
];

const RECENT_TABS = ['All', 'IT', 'Sales', 'Management', 'Finance', 'HR'] as const;

export const HomePage: React.FC<HomePageProps> = ({
  jobs,
  savedJobIds,
  onToggleSave,
  onPostJob,
  navigate,
}) => {
  const [heroQuery, setHeroQuery] = useState('');
  const [heroRegion, setHeroRegion] = useState('');
  const [activeTab, setActiveTab] = useState<(typeof RECENT_TABS)[number]>('All');
  const [testimonialSlide, setTestimonialSlide] = useState(0);
  const [videoOpen, setVideoOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number>(0);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate('jobs', {
      filters: {
        query: heroQuery.trim(),
        region: heroRegion ? [heroRegion] : [],
      },
    });
  };

  const activeJobs = useMemo(
    () => jobs.filter((j) => !j.status || j.status === 'active'),
    [jobs],
  );

  const recentJobs = useMemo(() => {
    const filtered =
      activeTab === 'All'
        ? activeJobs
        : activeJobs.filter((j) => {
            if (activeTab === 'IT') return j.category.includes('IT') || j.quickGroup === 'IT';
            if (activeTab === 'Sales') return j.category.includes('Sales') || j.quickGroup === 'Sales';
            if (activeTab === 'Management') return j.category.includes('Management') || j.quickGroup === 'Management';
            if (activeTab === 'Finance') return j.category.includes('Accounting') || j.category.includes('finance');
            if (activeTab === 'HR') return j.category.includes('HR');
            return true;
          });
    return filtered.slice(0, 6);
  }, [activeJobs, activeTab]);

  return (
    <div className="bg-white overflow-x-clip">
      {/* 1. HERO SPLIT SECTION (matching uploaded Jobhub layout) */}
      <section className="relative pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Content Column */}
          <div className="lg:col-span-6 space-y-6">
            <p className="text-[12.5px] font-bold tracking-[0.08em] uppercase text-[#3b82f6]">
              Best Jobs Place in Ghana
            </p>

            <h1 className="font-display text-[40px] sm:text-[52px] lg:text-[56px] font-extrabold text-[#1e2028] leading-[1.08] tracking-[-0.025em] text-balance">
              The Easiest Way to Get Your New Job
            </h1>

            <p className="text-[15.5px] leading-relaxed text-[#6e7483] max-w-[490px]">
              Discover verified openings across Accra, Kumasi, Tema, and remote roles — connecting thousands of job seekers with leading employers every day.
            </p>

            {/* Floating White Search Card */}
            <form
              onSubmit={handleHeroSearch}
              className="bg-white rounded-2xl p-2 sm:p-2.5 soft-float-shadow border border-slate-100 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-[540px]"
            >
              <div className="flex items-center gap-2.5 flex-1 px-3 py-2 border-b sm:border-b-0 sm:border-r border-slate-100">
                <Briefcase className="w-4 h-4 text-[#949cb0] shrink-0" />
                <input
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder="Job title"
                  className="w-full text-[13.5px] text-[#1e2028] placeholder:text-[#949cb0] focus:outline-none bg-transparent"
                />
              </div>

              <div className="flex items-center gap-2.5 sm:w-[175px] px-3 py-2">
                <MapPin className="w-4 h-4 text-[#949cb0] shrink-0" />
                <select
                  value={heroRegion}
                  onChange={(e) => setHeroRegion(e.target.value)}
                  aria-label="Select region"
                  className="w-full text-[13.5px] text-[#1e2028] focus:outline-none bg-transparent cursor-pointer"
                >
                  <option value="">Location</option>
                  {REGIONS.map((reg) => (
                    <option key={reg} value={reg}>
                      {reg}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="px-7 py-3 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13.5px] font-semibold shadow-md shadow-[#8e63f6]/25 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                Find now
              </button>
            </form>

            {/* Popular Searches Line */}
            <p className="text-[13px] text-[#6e7483] pt-1">
              <strong className="text-[#1e2028] font-semibold mr-1.5">Popular Searches:</strong>
              {['Developer', 'Sales', 'Marketing', 'Finance', 'Manager', 'Accra'].map((term, idx, arr) => (
                <React.Fragment key={term}>
                  <button
                    type="button"
                    onClick={() => navigate('jobs', { filters: { query: term } })}
                    className="hover:text-[#8e63f6] transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                  {idx < arr.length - 1 && <span className="mr-1">,</span>}
                </React.Fragment>
              ))}
            </p>
          </div>

          {/* Right Photo Diamond Collage with independent bubbling motion */}
          <div className="lg:col-span-6 flex items-center justify-center relative py-4 lg:py-0">
            <div className="relative w-full max-w-[480px] aspect-[469/477] select-none">
              {/* Soft ambient rising bubble accents */}
              <span
                aria-hidden="true"
                className="hero-micro-bubble pointer-events-none absolute left-[46%] top-[4%] w-3.5 h-3.5 rounded-full bg-[#8e63f6]/25 border border-[#8e63f6]/35"
                style={{ '--bubble-dur': '5.4s', '--bubble-delay': '-0.6s' } as React.CSSProperties}
              />
              <span
                aria-hidden="true"
                className="hero-micro-bubble pointer-events-none absolute right-[4%] top-[24%] w-4.5 h-4.5 rounded-full bg-[#ffcfb3]/45 border border-[#ffb085]/40"
                style={{ '--bubble-dur': '6.1s', '--bubble-delay': '-2.2s' } as React.CSSProperties}
              />
              <span
                aria-hidden="true"
                className="hero-micro-bubble pointer-events-none absolute left-[2%] top-[33%] w-3 h-3 rounded-full bg-[#60a5fa]/30 border border-[#60a5fa]/40"
                style={{ '--bubble-dur': '4.8s', '--bubble-delay': '-1.4s' } as React.CSSProperties}
              />
              <span
                aria-hidden="true"
                className="hero-micro-bubble pointer-events-none absolute right-[12%] bottom-[12%] w-3.5 h-3.5 rounded-full bg-[#8e63f6]/20 border border-[#8e63f6]/30"
                style={{ '--bubble-dur': '5.9s', '--bubble-delay': '-3.4s' } as React.CSSProperties}
              />

              {/* Large Right Diamond (Back layer) */}
              <div
                className="hero-bubble-main absolute z-10 pointer-events-auto"
                style={{ left: '14.8%', top: '10.5%', width: '85%' }}
              >
                <img
                  src="/assets/aistudio/image_8e1d01ea.png"
                  alt="Colleagues reviewing plans on a laptop together"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto block drop-shadow-[0_18px_28px_rgba(30,32,40,0.12)] transition-transform duration-300 ease-out hover:scale-[1.03]"
                />
              </div>

              {/* Top-Left Diamond */}
              <div
                className="hero-bubble-tl absolute z-20 pointer-events-auto"
                style={{ left: '-0.1%', top: '1.6%', width: '45.6%' }}
              >
                <img
                  src="/assets/aistudio/image_79a5beff.png"
                  alt="Team shaking hands around a meeting table"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto block drop-shadow-[0_16px_26px_rgba(30,32,40,0.14)] transition-transform duration-300 ease-out hover:scale-[1.05]"
                />
              </div>

              {/* Small Middle-Left Diamond */}
              <div
                className="hero-bubble-ml absolute z-20 pointer-events-auto"
                style={{ left: '-1.1%', top: '40%', width: '24.4%' }}
              >
                <img
                  src="/assets/aistudio/image_5e2c30f1.png"
                  alt="Two creatives smiling at a laptop"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto block drop-shadow-[0_14px_22px_rgba(30,32,40,0.13)] transition-transform duration-300 ease-out hover:scale-[1.07]"
                />
              </div>

              {/* Bottom-Left Diamond (Front layer) */}
              <div
                className="hero-bubble-bl absolute z-30 pointer-events-auto"
                style={{ left: '4.6%', top: '56.9%', width: '46.1%' }}
              >
                <img
                  src="/src/assets/images/hero_diamond_bottom.png"
                  alt="Professionals collaborating in a bright studio"
                  referrerPolicy="no-referrer"
                  className="w-full h-auto block drop-shadow-[0_18px_28px_rgba(30,32,40,0.15)] transition-transform duration-300 ease-out hover:scale-[1.04]"
                />
              </div>

              {/* Playful Peach Triangle Accent */}
              <svg
                aria-hidden="true"
                viewBox="0 0 60 50"
                className="hero-bubble-accent absolute z-30 pointer-events-none"
                style={{ left: '2.2%', top: '85.8%', width: '11.4%' }}
              >
                <path
                  d="M27 5.5 C29.5 2 34 2.8 35.4 6.8 L48.5 40.5 C49.8 44.1 46.8 47.7 43 47 L7.5 39.8 C3.6 39 2.2 34.4 5 31.5 Z"
                  fill="#ffdac6"
                />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* 2. BROWSE BY CATEGORY (4x2 Grid matching uploaded image) */}
      <section className="py-12 sm:py-16 bg-white relative">
        {/* Decorative subtle translucent violet ring on right edge */}
        <div className="hidden xl:block absolute -right-16 bottom-6 w-36 h-36 rounded-full border-[18px] border-[#8e63f6]/15 pointer-events-none" />

        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-9">
            <div>
              <h2 className="font-display text-[30px] sm:text-[36px] font-extrabold text-[#1e2028] tracking-tight mb-1.5">
                Browse by category
              </h2>
              <p className="text-[14.5px] text-[#6e7483] max-w-[490px]">
                Find the type of work you need, clearly organized across Ghana&apos;s top industries and career paths.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('jobs')}
              className="self-start sm:self-auto inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border border-slate-200 hover:border-[#8e63f6] text-[13.5px] font-semibold text-[#1e2028] hover:text-[#8e63f6] transition-colors cursor-pointer whitespace-nowrap"
            >
              Browse all <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {CATEGORY_CARDS.map((card) => (
              <button
                key={card.key}
                type="button"
                onClick={() => navigate('jobs', { filters: { category: [card.filter], query: '' } })}
                className="group bg-white rounded-2xl border border-slate-100 hover:border-[#8e63f6]/40 hover:shadow-lg hover:shadow-[#8e63f6]/8 p-7 text-center transition-all cursor-pointer flex flex-col items-center justify-center min-h-[210px]"
              >
                <div className="mb-5 group-hover:-translate-y-1 transition-transform">
                  <CategoryIconBox kind={card.key} />
                </div>
                <h3 className="font-display text-[17px] font-bold text-[#1e2028] group-hover:text-[#8e63f6] transition-colors leading-snug mb-1.5">
                  {card.title}
                </h3>
                <p className="text-[12.5px] text-[#8c93a0] tabular-nums">
                  {card.count} Available Vacancy
                </p>
              </button>
            ))}

            {/* 8th Featured Total Count Card */}
            <div className="bg-white rounded-2xl border border-slate-100 p-7 text-center flex flex-col items-center justify-center min-h-[210px] shadow-xs">
              <p className="font-display text-[32px] font-extrabold text-[#1e2028] tabular-nums tracking-tight mb-1">
                18,265+
              </p>
              <p className="text-[12.5px] text-[#8c93a0] mb-5">Jobs are waiting for you</p>
              <button
                type="button"
                onClick={() => navigate('jobs')}
                className="px-7 py-2.5 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13px] font-semibold shadow-sm shadow-[#8e63f6]/25 transition-colors cursor-pointer"
              >
                Explore more
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 3. ABOUT US / POST YOUR JOB SPLIT SECTION */}
      <section className="py-16 sm:py-20 bg-white">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Leaf-Shaped Visual Frame with Play Button */}
          <div className="lg:col-span-6 relative">
            <div className="hidden sm:block absolute -top-6 right-4 w-28 h-28 dot-pattern-violet -z-10" />
            <div className="relative rounded-tl-[84px] rounded-br-[84px] rounded-tr-[20px] rounded-bl-[20px] overflow-hidden shadow-xl h-[340px] sm:h-[400px] bg-slate-200 flex items-center justify-center group">
              <img
                src="/src/assets/images/about_team_collab_1797936530718.jpg"
                alt="African professionals collaborating around a laptop in an Accra office"
                referrerPolicy="no-referrer"
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/20 to-black/10" />

              {/* Center Play Button */}
              <button
                type="button"
                onClick={() => setVideoOpen(true)}
                aria-label="Preview how GhanaJob works"
                className="relative z-10 w-20 h-20 rounded-full bg-white hover:scale-105 text-[#8e63f6] shadow-2xl flex items-center justify-center transition-transform cursor-pointer ring-8 ring-white/30"
              >
                <Play className="w-7 h-7 fill-[#8e63f6] ml-1" />
              </button>

              <div className="absolute bottom-6 left-8 right-8 text-white z-10">
                <p className="font-display font-bold text-[19px]">Hiring across Ghana in 3 steps</p>
                <p className="text-[13px] text-white/85">Post role · Match CVs · Schedule interviews</p>
              </div>
            </div>
          </div>

          {/* Right Copy Column */}
          <div className="lg:col-span-6 space-y-6">
            <div>
              <p className="text-[12.5px] font-bold uppercase tracking-[0.08em] text-[#3b82f6] mb-2">
                About Us
              </p>
              <h2 className="font-display text-[32px] sm:text-[38px] font-extrabold text-[#1e2028] leading-[1.14] tracking-tight text-balance">
                Post your job and find the people you need
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-[14px] text-[#6e7483] leading-relaxed">
                  Reach thousands of qualified professionals actively searching in Accra, Kumasi, Tema, Takoradi, and remote roles throughout West Africa.
                </p>
              </div>
              <div>
                <h3 className="font-display text-[15.5px] font-bold text-[#1e2028] mb-1">
                  Find fulltime &amp; internship job
                </h3>
                <p className="text-[13.5px] text-[#6e7483] leading-relaxed">
                  Publish permanent, contract, freelance, and graduate opportunities with clear requirements and instant email notifications.
                </p>
              </div>
              <div>
                <h3 className="font-display text-[15.5px] font-bold text-[#1e2028] mb-1">
                  Smart CV Library shortlisting
                </h3>
                <p className="text-[13.5px] text-[#6e7483] leading-relaxed">
                  Filter anonymized candidate profiles by education, experience, and skills before inviting top matches directly to interview.
                </p>
              </div>
            </div>

            <div className="pt-1 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={onPostJob}
                className="px-6 py-2.5 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13.5px] font-semibold shadow-sm transition-colors cursor-pointer"
              >
                Post a job
              </button>
              <button
                type="button"
                onClick={() => navigate('employers')}
                className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl border border-slate-200 hover:border-[#8e63f6] text-[13.5px] font-semibold text-[#1e2028] hover:text-[#8e63f6] transition-colors cursor-pointer"
              >
                Browse all <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 4. OUR HAPPY CUSTOMER (2-column testimonial carousel) */}
      <section className="py-16 bg-white">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <div className="max-w-[460px] mb-10">
            <h2 className="font-display text-[30px] sm:text-[36px] font-extrabold text-[#1e2028] tracking-tight mb-2">
              Our Happy Customer
            </h2>
            <p className="text-[14px] text-[#6e7483]">
              Trusted by leading hiring teams and ambitious professionals across Ghana and Africa.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {TESTIMONIAL_SLIDES[testimonialSlide].map((t) => (
              <article
                key={t.author}
                className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6 sm:p-8 flex items-start gap-5"
              >
                <div
                  className="w-16 h-16 rounded-2xl overflow-hidden shrink-0 border-2 border-white shadow-sm flex items-center justify-center font-display font-extrabold text-[18px]"
                  style={{ backgroundColor: t.tint, color: t.text }}
                >
                  <img
                    src={t.avatar}
                    alt={t.author}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                </div>

                <div className="min-w-0 flex-1">
                  <span className="block font-display text-[38px] leading-none text-[#dbeafe] -mb-3 select-none">
                    “
                  </span>
                  <h3 className="font-display text-[17px] font-bold text-[#1e2028] mb-2">
                    {t.headline}
                  </h3>
                  <p className="text-[13.5px] text-[#6e7483] leading-relaxed mb-5">
                    {t.quote}
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                    <div>
                      <p className="text-[13.5px] font-bold text-[#1e2028]">{t.author}</p>
                      <p className="text-[12px] text-[#8c93a0]">{t.role}</p>
                    </div>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`w-4 h-4 ${
                            i < t.rating ? 'text-[#f5b921] fill-[#f5b921]' : 'text-slate-200'
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Interactive Carousel Dots */}
          <div className="flex items-center justify-center gap-2 mt-7">
            {TESTIMONIAL_SLIDES.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setTestimonialSlide(idx)}
                aria-label={`Show testimonial slide ${idx + 1}`}
                className={`h-2 rounded-full transition-all cursor-pointer ${
                  testimonialSlide === idx ? 'w-6 bg-[#8e63f6]' : 'w-2 bg-slate-200 hover:bg-slate-300'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 5. RECENT JOBS (3x2 Modern Visual Card Grid) */}
      <section className="py-16 bg-white">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 mb-9">
            <div>
              <h2 className="font-display text-[30px] sm:text-[36px] font-extrabold text-[#1e2028] tracking-tight mb-1.5">
                Recent Jobs
              </h2>
              <p className="text-[14px] text-[#6e7483] tabular-nums">
                {activeJobs.length} active opportunities posted across Ghana
              </p>
            </div>

            {/* Interactive Category Filter Tabs */}
            <div className="flex flex-wrap items-center gap-1.5">
              {RECENT_TABS.map((tab) => {
                const active = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`px-4 py-1.5 rounded-lg text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-[#8e63f6] text-white shadow-sm'
                        : 'text-[#6e7483] hover:text-[#1e2028] hover:bg-slate-100'
                    }`}
                  >
                    {tab}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recentJobs.map((job, idx) => {
              const saved = savedJobIds.includes(job.id);
              const isUrgent = idx === 0 || idx === 2 || idx === 4 || job.isFeatured;
              return (
                <article
                  key={job.id}
                  className="group bg-white rounded-2xl border border-slate-100 hover:border-[#8e63f6]/35 hover:shadow-xl hover:shadow-[#8e63f6]/8 p-3.5 transition-all flex flex-col"
                >
                  {/* Visual Cover Header */}
                  <div
                    onClick={() => navigate('job-detail', { jobId: job.id })}
                    className="relative cursor-pointer mb-4"
                  >
                    <JobCoverGraphic category={job.category} seed={idx} alt={job.title} />
                    {isUrgent && (
                      <span className="absolute top-3 left-3 bg-[#ff9f43] text-white text-[10.5px] font-bold px-2.5 py-1 rounded-md shadow-xs">
                        Urgent
                      </span>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="px-1.5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2 min-w-0">
                        <CompanyLogo logoKey={job.logoKey} name={job.companyName} className="w-7 h-7 rounded-lg text-[10px]" />
                        <span className="text-[12px] font-medium text-[#6e7483] truncate">
                          {job.companyName}
                        </span>
                      </div>
                      <span className="text-[11px] font-semibold text-[#8e63f6] bg-[#f3efff] px-2.5 py-0.5 rounded-md whitespace-nowrap shrink-0">
                        {job.contractType.replace(' contract', '')}
                      </span>
                    </div>

                    <h3 className="mb-2.5">
                      <button
                        type="button"
                        onClick={() => navigate('job-detail', { jobId: job.id })}
                        className="font-display text-[17px] font-bold text-[#1e2028] group-hover:text-[#8e63f6] transition-colors text-left leading-snug line-clamp-2 cursor-pointer"
                      >
                        {job.title}
                      </button>
                    </h3>

                    <div className="flex items-center gap-4 text-[12px] text-[#8c93a0] mb-4">
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5" />
                        {job.date}
                      </span>
                      <span className="inline-flex items-center gap-1 truncate">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />
                        {job.region}
                      </span>
                    </div>

                    {/* Footer Price & Save Row */}
                    <div className="mt-auto pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                      <p className="font-display text-[15px] font-bold text-[#3b82f6] tabular-nums truncate">
                        {job.salaryRange || 'Competitive'}
                      </p>

                      <button
                        type="button"
                        onClick={() => onToggleSave(job.id)}
                        aria-label={saved ? 'Remove saved job' : 'Save job'}
                        className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                          saved
                            ? 'text-[#8e63f6] bg-[#f3efff]'
                            : 'text-[#8c93a0] hover:text-[#8e63f6] hover:bg-slate-50'
                        }`}
                      >
                        <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. FREQUENTLY ASKED QUESTIONS */}
      <section className="py-16 sm:py-20 bg-[#faf5f2]/80 border-t border-slate-100">
        <div className="max-w-[860px] mx-auto px-4 sm:px-6">
          <div className="text-center mb-10">
            <p className="text-[12.5px] font-bold uppercase tracking-[0.08em] text-[#8e63f6] mb-2">
              Support
            </p>
            <h2 className="font-display text-[30px] sm:text-[36px] font-extrabold text-[#1e2028] tracking-tight mb-2.5">
              Frequently Asked Questions
            </h2>
            <p className="text-[14.5px] text-[#6e7483] max-w-[560px] mx-auto">
              Clear answers for job seekers, employers, and recruitment agencies across Ghana.
            </p>
          </div>

          <div className="space-y-3">
            {FAQ_ITEMS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className={`bg-white rounded-2xl border transition-colors overflow-hidden soft-float-shadow ${
                    open ? 'border-[#8e63f6]/35' : 'border-slate-100'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? -1 : idx)}
                    aria-expanded={open}
                    className="w-full px-6 py-4.5 text-left font-display text-[15.5px] sm:text-[16.5px] font-bold text-[#1e2028] flex items-center justify-between gap-4 hover:text-[#8e63f6] transition-colors cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        open ? 'bg-[#8e63f6] text-white' : 'bg-[#f3efff] text-[#8e63f6]'
                      }`}
                    >
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                      />
                    </span>
                  </button>
                  {open && (
                    <div className="px-6 pb-5 pt-3.5 text-[14px] text-[#6e7483] leading-relaxed border-t border-slate-100">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-8 text-center">
            <p className="text-[13.5px] text-[#6e7483]">
              Still have questions?{' '}
              <button
                type="button"
                onClick={() => navigate('contact')}
                className="font-semibold text-[#8e63f6] hover:text-[#7546e8] hover:underline cursor-pointer"
              >
                Contact our team
              </button>
            </p>
          </div>
        </div>
      </section>

      {/* Quick Overview Modal when clicking the About Play Button */}
      {videoOpen && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setVideoOpen(false)}
        >
          <div
            className="bg-white rounded-2xl max-w-[560px] w-full p-6 sm:p-8 shadow-2xl animate-modal-in relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setVideoOpen(false)}
              aria-label="Close preview"
              className="absolute right-4 top-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#8e63f6] mb-1">
              How GhanaJob Works
            </p>
            <h3 className="font-display text-[24px] font-extrabold text-[#1e2028] mb-5">
              Hire or get hired in three simple steps
            </h3>
            <ol className="space-y-4 text-[14px] text-[#4b5162]">
              <li className="flex gap-3">
                <span className="w-7 h-7 rounded-full bg-[#f3efff] text-[#8e63f6] font-bold text-[13px] flex items-center justify-center shrink-0">1</span>
                <span><strong className="text-[#1e2028]">Create your free account</strong> — post a job opening or upload an anonymized CV profile in under two minutes.</span>
              </li>
              <li className="flex gap-3">
                <span className="w-7 h-7 rounded-full bg-[#f3efff] text-[#8e63f6] font-bold text-[13px] flex items-center justify-center shrink-0">2</span>
                <span><strong className="text-[#1e2028]">Filter &amp; shortlist matches</strong> — narrow candidates or roles by region, education, industry, and key skills.</span>
              </li>
              <li className="flex gap-3">
                <span className="w-7 h-7 rounded-full bg-[#f3efff] text-[#8e63f6] font-bold text-[13px] flex items-center justify-center shrink-0">3</span>
                <span><strong className="text-[#1e2028]">Apply &amp; connect directly</strong> — track applications, save favorite jobs, and activate daily email alerts.</span>
              </li>
            </ol>
            <button
              type="button"
              onClick={() => {
                setVideoOpen(false);
                navigate('jobs');
              }}
              className="mt-6 w-full py-3 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[14px] font-semibold cursor-pointer"
            >
              Browse Open Jobs
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
