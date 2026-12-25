import React, { useState } from 'react';
import { Check } from 'lucide-react';

interface PricingSectionProps {
  onSelectPlan: (planTitle: string) => void;
  onPostFreeJob: () => void;
  id?: string;
}

export const PricingSection: React.FC<PricingSectionProps> = ({
  onSelectPlan,
  onPostFreeJob,
  id = 'pricing-section',
}) => {
  const [yearly, setYearly] = useState(true);

  const plans = [
    {
      id: 'plan-intro',
      name: 'Intro',
      monthlyUsd: 20,
      yearlyUsd: 16,
      monthlyGhs: 240,
      yearlyGhs: 192,
      subtitle: 'For small teams posting their first roles in Ghana',
      features: [
        'Up to 3 Basic job listings',
        'Company logo on every post',
        'Email application notifications',
        'Standard search visibility',
        'Candidate inbox tracking',
      ],
      popular: false,
      isFreeOption: true,
    },
    {
      id: 'plan-base',
      name: 'Base',
      monthlyUsd: 50,
      yearlyUsd: 40,
      monthlyGhs: 600,
      yearlyGhs: 480,
      subtitle: 'For growing businesses hiring across departments',
      features: [
        'All Intro plan features',
        'Priority placement in results',
        'Auto-matching with CV library',
        'Excel export of applicants',
        'Dedicated email support',
      ],
      popular: false,
    },
    {
      id: 'plan-pro',
      name: 'Pro',
      monthlyUsd: 100,
      yearlyUsd: 80,
      monthlyGhs: 1200,
      yearlyGhs: 960,
      subtitle: 'For fast-scaling employers recruiting every month',
      features: [
        'Unlimited Premium job ads',
        'Direct CV database outreach',
        'Anonymous job posting mode',
        'Relevance filtering & sorting',
        'Team collaborator accounts',
      ],
      popular: true,
    },
    {
      id: 'plan-enterprise',
      name: 'Enterprise',
      monthlyUsd: 200,
      yearlyUsd: 160,
      monthlyGhs: 2400,
      yearlyGhs: 1920,
      subtitle: 'For recruitment agencies and multi-site groups',
      features: [
        'All Pro plan features',
        '100 monthly CV unlock credits',
        'Dedicated recruitment advisor',
        'Custom employer branding page',
        'Priority training coordination',
      ],
      popular: false,
    },
  ];

  return (
    <section id={id} className="py-16 sm:py-20 bg-white">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
        <div className="text-center max-w-[540px] mx-auto mb-9">
          <h2 className="font-display text-[30px] sm:text-[36px] font-extrabold text-[#1e2028] tracking-tight leading-tight mb-3">
            Choose The Offer
            <br />
            That Suits You
          </h2>
          <p className="text-[14px] text-[#6e7483] leading-relaxed">
            Transparent employer pricing designed for startups, enterprises, and recruitment agencies across Ghana.
          </p>

          {/* Interactive Billed Yearly / Billed Monthly Toggle */}
          <div className="mt-7 inline-flex items-center gap-3.5 text-[13.5px]">
            <button
              type="button"
              onClick={() => setYearly(true)}
              className={`cursor-pointer transition-colors ${
                yearly ? 'font-bold text-[#1e2028]' : 'text-[#6e7483]'
              }`}
            >
              Billed Yearly
            </button>

            <button
              type="button"
              role="switch"
              aria-checked={!yearly}
              aria-label="Toggle monthly or yearly billing"
              onClick={() => setYearly((v) => !v)}
              className="relative w-12 h-6 rounded-full bg-[#e9e4f5] transition-colors cursor-pointer p-0.5"
            >
              <span
                className={`block w-5 h-5 rounded-full bg-[#8e63f6] shadow-sm transition-transform duration-200 ${
                  yearly ? 'translate-x-0' : 'translate-x-6'
                }`}
              />
            </button>

            <button
              type="button"
              onClick={() => setYearly(false)}
              className={`cursor-pointer transition-colors ${
                !yearly ? 'font-bold text-[#1e2028]' : 'text-[#6e7483]'
              }`}
            >
              Billed Monthly
            </button>
          </div>
        </div>

        {/* Soft Warm Rounded Container with 4 Tiers & Elevated Pro Card */}
        <div className="bg-[#faf5f2] rounded-[28px] px-5 sm:px-8 lg:px-10 py-10 lg:py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-4 items-center">
            {plans.map((plan) => {
              const priceUsd = yearly ? plan.yearlyUsd : plan.monthlyUsd;
              const priceGhs = yearly ? plan.yearlyGhs : plan.monthlyGhs;

              if (plan.popular) {
                return (
                  <div
                    key={plan.id}
                    className="pricing-pro-card pricing-pro-sheen rounded-[24px] p-7 text-white relative lg:-my-6 lg:py-9 flex flex-col"
                  >
                    <div className="flex justify-end mb-3">
                      <span className="bg-white text-[#8e63f6] text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-xs">
                        Most Popular
                      </span>
                    </div>

                    <div className="flex items-baseline gap-1.5 mb-4">
                      <span className="font-display text-[38px] font-extrabold tracking-tight tabular-nums">
                        ${priceUsd}
                      </span>
                      <span className="text-[13px] text-white/80">/month</span>
                    </div>

                    <h3 className="font-display text-[22px] font-bold mb-1.5">{plan.name}</h3>
                    <p className="text-[12.5px] text-white/85 leading-relaxed mb-6">
                      {plan.subtitle}
                    </p>

                    <ul className="space-y-3 mb-7 flex-1 text-[13px] text-white/95">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-center gap-2.5">
                          <span className="w-4.5 h-4.5 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                            <Check className="w-3 h-3 text-white stroke-[2.5]" />
                          </span>
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>

                    <button
                      type="button"
                      onClick={() =>
                        onSelectPlan(`${plan.name} Plan (${yearly ? 'Yearly' : 'Monthly'}) · GH₵ ${priceGhs.toLocaleString('en-US')}`)
                      }
                      className="w-full py-3 rounded-xl bg-white hover:bg-slate-50 text-[#8e63f6] text-[13.5px] font-bold shadow-md transition-colors cursor-pointer"
                    >
                      Choose plan
                    </button>
                  </div>
                );
              }

              return (
                <div
                  key={plan.id}
                  className="p-5 sm:p-6 flex flex-col"
                >
                  <div className="flex items-baseline gap-1.5 mb-4">
                    <span className="font-display text-[34px] font-extrabold text-[#1e2028] tracking-tight tabular-nums">
                      ${priceUsd}
                    </span>
                    <span className="text-[13px] text-[#6e7483]">/month</span>
                  </div>

                  <h3 className="font-display text-[20px] font-bold text-[#1e2028] mb-1.5">
                    {plan.name}
                  </h3>
                  <p className="text-[12.5px] text-[#6e7483] leading-relaxed mb-6">
                    {plan.subtitle}
                  </p>

                  <ul className="space-y-3 mb-7 flex-1 text-[13px] text-[#4b5162]">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-center gap-2.5">
                        <span className="w-4.5 h-4.5 rounded-full bg-[#e9e4f5] flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3 text-[#8e63f6] stroke-[2.5]" />
                        </span>
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    type="button"
                    onClick={() => {
                      if (plan.isFreeOption) {
                        onPostFreeJob();
                        return;
                      }
                      onSelectPlan(`${plan.name} Plan (${yearly ? 'Yearly' : 'Monthly'}) · GH₵ ${priceGhs.toLocaleString('en-US')}`);
                    }}
                    className="w-full py-2.5 rounded-xl bg-white border border-slate-200 hover:border-[#8e63f6] text-[#8e63f6] text-[13.5px] font-semibold transition-colors cursor-pointer"
                  >
                    Choose plan
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};
