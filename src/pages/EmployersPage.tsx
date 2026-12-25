import React from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Globe2,
  Handshake,
  MapPin,
  Search,
} from 'lucide-react';
import type { ActiveModal, Company, PageRoute } from '../types';
import { PaymentBadges } from '../components/BrandAssets';

interface EmployersPageProps {
  companies: Company[];
  onSelectPayment: (planTitle: string) => void;
  onPostJob: () => void;
  navigate: (route: PageRoute) => void;
  openModal: (modal: ActiveModal) => void;
}

const PRICING_PLANS = [
  {
    id: 'basic',
    title: 'Basic Job Ads',
    price: 'FREE',
    priceColor: 'text-[#1e2028]',
    subtitle: 'For small businesses',
    buttonLabel: 'Post a Free Job Ad',
    buttonClass: 'bg-[#1e2028] hover:bg-[#2c2f3b]',
    highlighted: false,
    features: [
      '3 basic job ads per month',
      '30-day listing duration',
      'Standard search visibility',
      'Employer dashboard',
      'Application notifications',
    ],
    isFree: true,
    paymentLabel: '',
  },
  {
    id: 'premium',
    title: 'Premium Job Ad',
    price: 'GH₵250',
    priceColor: 'text-[#8e63f6]',
    subtitle: 'Per job · 30 days',
    buttonLabel: 'Post a Premium Job',
    buttonClass: 'bg-[#8e63f6] hover:bg-[#7546e8] shadow-sm shadow-[#8e63f6]/25',
    highlighted: true,
    features: [
      'Featured job placement',
      'Priority search visibility',
      'Company logo and branding',
      'Social media promotion',
      'Application tracking',
      'Email notifications',
    ],
    isFree: false,
    paymentLabel: 'Premium Job Ad · GH₵250',
  },
  {
    id: 'unlimited',
    title: 'Unlimited Job Ads',
    price: 'GH₵1,000',
    priceColor: 'text-[#8e63f6]',
    subtitle: 'Per month',
    buttonLabel: 'Get Unlimited Access',
    buttonClass: 'bg-[#8e63f6] hover:bg-[#7546e8] shadow-sm shadow-[#8e63f6]/25',
    highlighted: false,
    features: [
      'Unlimited premium job ads',
      'Featured job visibility',
      'Advanced applicant management',
      'Company branding',
      'Priority employer support',
      'Enhanced company profile',
    ],
    isFree: false,
    paymentLabel: 'Unlimited Job Ads · GH₵1,000 / month',
  },
];

export const EmployersPage: React.FC<EmployersPageProps> = ({
  onSelectPayment,
  onPostJob,
  navigate,
  openModal,
}) => {

  return (
    <div className="bg-white">
      {/* Modern 2-Column Hero Banner with Photography */}
      <section className="bg-[#faf5f2] border-b border-slate-100 py-14 sm:py-16">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-6 space-y-5">
            <p className="text-[12.5px] font-bold uppercase tracking-[0.08em] text-[#3b82f6]">
              For Employers &amp; Recruiters
            </p>
            <h1 className="font-display text-[36px] sm:text-[48px] font-extrabold text-[#1e2028] leading-[1.08] tracking-tight text-balance">
              Recruit Your Future Talents Faster
            </h1>
            <p className="text-[15.5px] text-[#6e7483] max-w-[520px] leading-relaxed">
              Our DNA is commitment, advisory, and excellence. Reach verified job seekers across Ghana, shortlist top CVs, and manage hiring in one clean workspace.
            </p>
            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <button
                type="button"
                onClick={onPostJob}
                className="px-7 py-3 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[14px] font-semibold shadow-md shadow-[#8e63f6]/25 transition-colors cursor-pointer"
              >
                Post a Free Job
              </button>
              <button
                type="button"
                onClick={() => navigate('cvs')}
                className="px-7 py-3 rounded-xl bg-white border border-slate-200 hover:border-[#8e63f6] text-[#1e2028] hover:text-[#8e63f6] text-[14px] font-semibold transition-colors inline-flex items-center gap-2 cursor-pointer"
              >
                <Search className="w-4 h-4" /> Browse CV Library
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="rounded-3xl overflow-hidden shadow-xl border-4 border-white aspect-[16/10] bg-slate-200">
              <img
                src="/src/assets/images/employers_hero_team_1797936532737.jpg"
                alt="Hiring manager shaking hands with a candidate in a sunlit modern office"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Find the Hiring Plan That Fits Your Team — 3-Column Pricing Section */}
      <section id="pricing-section" className="py-14 sm:py-16 bg-white">
        <div className="max-w-[1180px] mx-auto px-4 sm:px-6">
          <div className="text-center max-w-[540px] mx-auto mb-10">
            <h2 className="font-display text-[30px] sm:text-[36px] font-extrabold text-[#1e2028] tracking-tight leading-tight mb-2">
              Find the Hiring Plan
              <br />
              That Fits Your Team
            </h2>
            <p className="text-[14px] text-[#6e7483]">
              Publish vacancies and connect with qualified talent across Ghana with clear, upfront pricing.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
            {PRICING_PLANS.map((plan) => (
              <div
                key={plan.id}
                className={`bg-white rounded-[18px] border transition-all px-7 py-7 flex flex-col hover:shadow-lg hover:shadow-[#8e63f6]/8 ${
                  plan.highlighted
                    ? 'border-[#8e63f6]/45 shadow-md shadow-[#8e63f6]/10'
                    : 'border-slate-200 shadow-xs hover:border-[#8e63f6]/35'
                }`}
              >
                <div className="text-center mb-5">
                  <h3 className="font-display text-[20px] font-bold text-[#1e2028] pb-3">
                    {plan.title}
                  </h3>
                  <div className={`h-[2px] w-full rounded-full ${plan.highlighted ? 'bg-[#8e63f6]' : 'bg-[#8e63f6]/40'}`} />
                </div>

                <div className="text-center mb-5">
                  <p className={`font-display text-[36px] font-extrabold tracking-tight tabular-nums leading-tight ${plan.priceColor}`}>
                    {plan.price}
                  </p>
                  <p className="text-[14px] text-[#6e7483] mt-1.5">{plan.subtitle}</p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    if (plan.isFree) {
                      onPostJob();
                      return;
                    }
                    onSelectPayment(plan.paymentLabel);
                  }}
                  className={`w-full py-3 rounded-xl text-white text-[14px] font-bold transition-colors cursor-pointer ${plan.buttonClass}`}
                >
                  {plan.buttonLabel}
                </button>

                <div className="border-t border-slate-100 my-5" />

                <ul className="space-y-3 text-[14px] text-[#4b5162] flex-1">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-[#f3efff] flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-3 h-3 text-[#8e63f6] stroke-[2.6]" />
                      </span>
                      <span className="leading-snug">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-8 text-center text-[12.5px] text-[#6e7483]">
            <p>
              Pay securely via Mobile Money, Visa, Mastercard, local or international bank transfer, or PayPal.
            </p>
            <PaymentBadges />
          </div>
        </div>
      </section>

      {/* Agency & Training Split */}
      <section className="py-16 bg-[#faf5f2]">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xs flex flex-col">
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#3b82f6] mb-2">
              Recruitment Agencies
            </p>
            <h2 className="font-display text-[24px] font-extrabold text-[#1e2028] mb-3 leading-snug">
              Your dedicated staffing partner in Ghana
            </h2>
            <ul className="space-y-2.5 text-[13.5px] text-[#6e7483] mb-7 flex-1">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#8e63f6] mt-0.5 shrink-0" />
                <span>Unlimited job ad posting packages and full CV Database access.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#8e63f6] mt-0.5 shrink-0" />
                <span>Strengthen your agency brand among active candidates.</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#8e63f6] mt-0.5 shrink-0" />
                <span>Personalized customer advisor support across every campaign.</span>
              </li>
            </ul>
            <button
              type="button"
              onClick={() => openModal({ type: 'contact', topic: 'agency' })}
              className="self-start px-6 py-2.5 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13.5px] font-semibold cursor-pointer"
            >
              Contact our Team
            </button>
          </div>

          <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-xs flex flex-col">
            <p className="text-[12px] font-bold uppercase tracking-wider text-[#3b82f6] mb-2">
              Corporate Training
            </p>
            <h2 className="font-display text-[24px] font-extrabold text-[#1e2028] mb-3 leading-snug">
              Upskill your team with expert trainers
            </h2>
            <ol className="space-y-2 text-[13.5px] text-[#6e7483] list-decimal list-inside mb-7 flex-1">
              <li>Share your team&apos;s training goals.</li>
              <li>We qualify your needs and match the ideal trainer.</li>
              <li>Review your tailored proposal free of charge.</li>
              <li>Approve the trainer and schedule your program.</li>
            </ol>
            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => openModal({ type: 'contact', topic: 'training' })}
                className="px-6 py-2.5 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13.5px] font-semibold cursor-pointer"
              >
                Request Training
              </button>
              <button
                type="button"
                onClick={() => openModal({ type: 'how-it-works', topic: 'training' })}
                className="px-6 py-2.5 rounded-xl border border-slate-200 hover:border-[#8e63f6] text-[#1e2028] text-[13.5px] font-semibold cursor-pointer"
              >
                View Modules
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Network Proof Strip */}
      <section className="py-14 bg-[#8e63f6] text-white">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { icon: Handshake, label: 'Number 1 in Recruitment 2.0' },
            { icon: MapPin, label: '1.5M monthly network visits' },
            { icon: Globe2, label: 'Present in 37 African countries' },
            { icon: Award, label: '900+ new companies monthly' },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3.5">
              <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
                <item.icon className="w-6 h-6" />
              </div>
              <p className="text-[13.5px] font-semibold leading-snug">{item.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Values */}
      <section className="py-16 bg-white">
        <div className="max-w-[1120px] mx-auto px-4 sm:px-6">
          <div className="text-center max-w-[540px] mx-auto mb-10">
            <h2 className="font-display text-[30px] font-extrabold text-[#1e2028] mb-2">
              Our Core Values
            </h2>
            <p className="text-[14px] text-[#6e7483]">
              Boosting the value of your human capital through partnership and trust.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {[
              { title: 'Customer Satisfaction', body: 'Long-term partnership built around your hiring goals.' },
              { title: 'Courage', body: 'Stepping up in both growth sprints and complex searches.' },
              { title: 'Respect', body: 'Prompt, proactive responses that value every collaborator.' },
              { title: 'Authenticity', body: 'Integrity, transparency, and rigor across every placement.' },
              { title: 'Listening', body: 'Active understanding that strengthens every match we deliver.' },
            ].map((v) => (
              <div key={v.title} className="p-5 rounded-2xl bg-[#faf5f2] border border-slate-100">
                <h3 className="font-display text-[15.5px] font-bold text-[#1e2028] mb-1.5">{v.title}</h3>
                <p className="text-[12.5px] text-[#6e7483] leading-relaxed">{v.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
