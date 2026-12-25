import React, { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { Company } from '../types';
import { CompanyLogo } from './BrandAssets';

interface CompaniesCarouselProps {
  companies: Company[];
  onSelectCompany: (companyId: string) => void;
  variant?: 'home' | 'employers';
}

export const CompaniesCarousel: React.FC<CompaniesCarouselProps> = ({
  companies,
  onSelectCompany,
  variant = 'home',
}) => {
  const featured = companies.find((c) => c.featured) || companies[0];
  const pool =
    variant === 'employers'
      ? companies.filter((c) =>
          ['acomm', 'chateau', 'homeofh', 'soko', 'africawork', 'sat-intl', 'orion', 'mountype'].includes(c.id),
        )
      : companies.filter((c) =>
          ['security-sys', 'aquila', 'mountype', 'urateus', 'africawork', 'sat-intl', 'good-roll', 'choice-intl', 'viscority'].includes(c.id),
        );

  const [offset, setOffset] = useState(0);
  const visibleCount = 5;
  const maxOffset = Math.max(0, pool.length - visibleCount);

  const handlePrev = () => setOffset((prev) => (prev <= 0 ? maxOffset : prev - 1));
  const handleNext = () => setOffset((prev) => (prev >= maxOffset ? 0 : prev + 1));

  const visibleCompanies = [];
  for (let i = 0; i < Math.min(visibleCount, pool.length); i++) {
    visibleCompanies.push(pool[(offset + i) % pool.length]);
  }

  return (
    <section className="py-12 bg-white">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
        <h2 className="text-center font-display text-[28px] sm:text-[32px] font-bold text-[#0c2d42] mb-8">
          Companies Hiring
        </h2>

        <div className="flex flex-col md:flex-row items-stretch justify-center gap-6 md:gap-8">
          {/* Featured Company Card */}
          <button
            type="button"
            onClick={() => onSelectCompany(featured.id)}
            className="group w-full md:w-[225px] shrink-0 rounded-[10px] border-2 border-[#c11226] overflow-hidden bg-white hover:shadow-md transition-shadow text-left cursor-pointer"
          >
            <div className="bg-[#c11226] text-white text-center text-[13px] font-semibold py-2">
              Featured Company
            </div>
            <div className="h-[104px] flex items-center justify-center px-4 group-hover:scale-[1.02] transition-transform">
              <span className="font-display font-extrabold text-[30px] tracking-tight text-slate-950">
                africa<span className="text-[#c11226]">shore</span>
              </span>
            </div>
          </button>

          {/* Horizontal Logo Carousel */}
          <div className="flex-1 flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous companies"
              className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:text-[#0c3d59] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>

            <div className="flex-1 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {visibleCompanies.map((company) => (
                <button
                  key={company.id}
                  type="button"
                  onClick={() => onSelectCompany(company.id)}
                  title={`View jobs at ${company.name}`}
                  className="group h-[96px] rounded-[6px] border border-slate-200 bg-white hover:border-[#0c3d59]/40 hover:shadow-sm transition-all flex items-center justify-center p-2 cursor-pointer"
                >
                  <CompanyLogo
                    logoKey={company.logoKey}
                    name={company.name}
                    className="w-full h-full border-0 p-1 group-hover:scale-105 transition-transform"
                  />
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleNext}
              aria-label="Next companies"
              className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 hover:text-[#0c3d59] hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
