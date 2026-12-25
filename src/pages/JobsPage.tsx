import React, { useEffect, useMemo, useState } from 'react';
import { Bookmark, Briefcase, ChevronDown, ChevronRight, Clock, MapPin, Plus, X } from 'lucide-react';
import type { Company, Job, JobFilters, PageRoute } from '../types';
import {
  CONTRACT_TYPES,
  EDUCATION_LEVELS,
  EXPERIENCE_LEVELS,
  INDUSTRIES,
  JOB_CATEGORIES,
  REGIONS,
  SPOKEN_LANGUAGES,
} from '../data/mockData';
import { CompanyLogo } from '../components/BrandAssets';

interface JobsPageProps {
  jobs: Job[];
  companies: Company[];
  filters: JobFilters;
  onUpdateFilters: (next: JobFilters) => void;
  navigate: (route: PageRoute, opts?: { jobId?: string; filters?: Partial<JobFilters> }) => void;
  savedJobIds: string[];
  onToggleSave: (jobId: string) => void;
}

type AccordionKey = 'category' | 'industry' | 'education' | 'experience' | 'contractType' | 'region' | 'language';

export const JobsPage: React.FC<JobsPageProps> = ({
  jobs,
  companies,
  filters,
  onUpdateFilters,
  navigate,
  savedJobIds,
  onToggleSave,
}) => {
  const [searchInput, setSearchInput] = useState(filters.query);

  useEffect(() => {
    setSearchInput(filters.query);
  }, [filters.query]);

  const [openGroups, setOpenGroups] = useState<Record<AccordionKey, boolean>>({
    category: true,
    industry: false,
    education: false,
    experience: false,
    contractType: true,
    region: true,
    language: false,
  });
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 8;

  const toggleGroup = (key: AccordionKey) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const toggleFilterValue = (key: AccordionKey, value: string) => {
    const existing = filters[key];
    const updated = existing.includes(value)
      ? existing.filter((item) => item !== value)
      : [...existing, value];
    onUpdateFilters({ ...filters, [key]: updated });
    setCurrentPage(1);
  };

  const clearAllFilters = () => {
    setSearchInput('');
    onUpdateFilters({
      query: '',
      category: [],
      industry: [],
      education: [],
      experience: [],
      contractType: [],
      region: [],
      language: [],
      companyId: undefined,
      quickGroup: 'all',
    });
    setCurrentPage(1);
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateFilters({ ...filters, query: searchInput.trim() });
    setCurrentPage(1);
  };

  const filteredJobs = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return jobs.filter((job) => {
      if (job.status && job.status !== 'active') return false;
      if (q) {
        const hay = `${job.title} ${job.companyName} ${job.summary} ${job.skills.join(' ')} ${job.region} ${job.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (filters.companyId && job.companyId !== filters.companyId) return false;
      if (filters.quickGroup && filters.quickGroup !== 'all') {
        if (filters.quickGroup === 'IT' && job.quickGroup !== 'IT' && !job.category.includes('IT')) return false;
        if (filters.quickGroup === 'Sales' && job.quickGroup !== 'Sales' && job.category !== 'Sales') return false;
        if (filters.quickGroup === 'Management' && job.quickGroup !== 'Management' && job.category !== 'Management') return false;
      }
      if (filters.category.length > 0 && !filters.category.includes(job.category)) return false;
      if (filters.industry.length > 0 && !filters.industry.includes(job.industry)) return false;
      if (filters.education.length > 0 && !filters.education.includes(job.educationLevel)) return false;
      if (filters.experience.length > 0 && !filters.experience.includes(job.experienceLevel)) return false;
      if (filters.contractType.length > 0 && !filters.contractType.includes(job.contractType)) return false;
      if (filters.region.length > 0 && !filters.region.includes(job.region)) return false;
      if (filters.language.length > 0 && !filters.language.some((l) => job.languages.includes(l))) return false;
      return true;
    });
  }, [jobs, filters]);

  const totalPages = Math.max(1, Math.ceil(filteredJobs.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const pageJobs = filteredJobs.slice((safePage - 1) * pageSize, safePage * pageSize);

  const activeFilterCount =
    filters.category.length +
    filters.industry.length +
    filters.education.length +
    filters.experience.length +
    filters.contractType.length +
    filters.region.length +
    filters.language.length +
    (filters.companyId ? 1 : 0) +
    (filters.query ? 1 : 0) +
    (filters.quickGroup && filters.quickGroup !== 'all' ? 1 : 0);

  const activeCompany = filters.companyId
    ? companies.find((c) => c.id === filters.companyId)
    : undefined;

  const filterSections: { key: AccordionKey; label: string; options: string[] }[] = [
    { key: 'category', label: 'Job Category', options: JOB_CATEGORIES },
    { key: 'region', label: 'Region', options: REGIONS },
    { key: 'contractType', label: 'Contract Type', options: CONTRACT_TYPES },
    { key: 'industry', label: 'Industries', options: INDUSTRIES },
    { key: 'education', label: 'Education Level', options: EDUCATION_LEVELS },
    { key: 'experience', label: 'Experience Level', options: EXPERIENCE_LEVELS },
    { key: 'language', label: 'Spoken Language', options: SPOKEN_LANGUAGES },
  ];

  const PaginationBar = () => (
    <div className="flex items-center justify-end gap-1.5 text-[13px] text-[#6e7483]">
      {Array.from({ length: totalPages }).map((_, i) => {
        const p = i + 1;
        return (
          <button
            key={p}
            type="button"
            onClick={() => {
              setCurrentPage(p);
              window.scrollTo({ top: 180, behavior: 'smooth' });
            }}
            className={`w-8 h-8 rounded-lg font-semibold cursor-pointer tabular-nums transition-colors ${
              p === safePage
                ? 'bg-[#8e63f6] text-white shadow-sm'
                : 'hover:bg-slate-100 text-[#1e2028]'
            }`}
          >
            {p}
          </button>
        );
      })}
      {totalPages > 1 && safePage < totalPages && (
        <button
          type="button"
          onClick={() => {
            setCurrentPage((p) => Math.min(totalPages, p + 1));
            window.scrollTo({ top: 180, behavior: 'smooth' });
          }}
          className="w-8 h-8 rounded-lg hover:bg-slate-100 text-[#1e2028] flex items-center justify-center cursor-pointer"
          aria-label="Next page"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );

  return (
    <div className="bg-white min-h-[75vh]">
      {/* Clean Modern Search Header Band */}
      <section className="bg-[#faf5f2] border-b border-slate-100 py-12">
        <div className="max-w-[1220px] mx-auto px-4 sm:px-6 text-center">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#3b82f6] mb-2">
            Browse Opportunities
          </p>
          <h1 className="font-display text-[34px] sm:text-[42px] font-extrabold text-[#1e2028] tracking-tight mb-6">
            Find Your Next Role
          </h1>

          <form
            onSubmit={handleSearchSubmit}
            className="bg-white rounded-2xl p-2 soft-float-shadow border border-slate-100 max-w-[600px] mx-auto flex flex-col sm:flex-row items-stretch sm:items-center gap-2"
          >
            <div className="flex items-center gap-2.5 flex-1 px-3 py-2">
              <Briefcase className="w-4 h-4 text-[#949cb0] shrink-0" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Job title, company, or skill..."
                className="w-full text-[13.5px] text-[#1e2028] placeholder:text-[#949cb0] focus:outline-none bg-transparent"
              />
            </div>
            <button
              type="submit"
              className="px-7 py-2.5 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              Find now
            </button>
          </form>
        </div>
      </section>

      {/* Main Content Two-Column Layout */}
      <section className="max-w-[1220px] mx-auto px-4 sm:px-6 py-10">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Modern Clean Filter Sidebar */}
          <aside className="w-full lg:w-[270px] shrink-0">
            <div className="space-y-3">
              {filterSections.map((section) => {
                const isOpen = openGroups[section.key] || filters[section.key].length > 0;
                const selectedCount = filters[section.key].length;

                return (
                  <div
                    key={section.key}
                    className="rounded-2xl border border-slate-100 bg-white shadow-xs overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggleGroup(section.key)}
                      className="w-full px-4 py-3.5 text-[13.5px] font-bold text-[#1e2028] hover:text-[#8e63f6] flex items-center justify-between gap-2 transition-colors cursor-pointer"
                    >
                      <span className="truncate">
                        {section.label}
                        {selectedCount > 0 && (
                          <span className="ml-1.5 text-[12px] font-semibold text-[#8e63f6] tabular-nums">
                            ({selectedCount})
                          </span>
                        )}
                      </span>
                      {isOpen ? (
                        <ChevronDown className="w-4 h-4 text-[#8e63f6] shrink-0" />
                      ) : (
                        <Plus className="w-4 h-4 text-slate-400 shrink-0" />
                      )}
                    </button>

                    {isOpen && (
                      <div className="px-4 pb-4 max-h-[210px] overflow-y-auto directory-scroll space-y-2 border-t border-slate-50 pt-3">
                        {section.options.map((opt) => {
                          const checked = filters[section.key].includes(opt);
                          return (
                            <label
                              key={opt}
                              className="flex items-start gap-2.5 text-[12.5px] text-[#4b5162] hover:text-[#8e63f6] cursor-pointer"
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleFilterValue(section.key, opt)}
                                className="mt-0.5 accent-[#8e63f6] rounded cursor-pointer"
                              />
                              <span className="leading-snug">{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}

              {activeFilterCount > 0 && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="w-full py-2.5 rounded-xl border border-slate-200 text-[12.5px] font-semibold text-[#6e7483] hover:border-[#8e63f6] hover:text-[#8e63f6] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  Clear all filters ({activeFilterCount})
                </button>
              )}
            </div>
          </aside>

          {/* Right Job Results */}
          <div className="flex-1 min-w-0">
            {/* Quick Category Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex flex-wrap items-center gap-1.5">
                {(['all', 'Management', 'IT', 'Sales'] as const).map((group) => {
                  const label = group === 'all' ? 'All Jobs' : `${group} Jobs`;
                  const active = (filters.quickGroup || 'all') === group;
                  return (
                    <button
                      key={group}
                      type="button"
                      onClick={() => {
                        onUpdateFilters({ ...filters, quickGroup: group });
                        setCurrentPage(1);
                      }}
                      className={`px-4 py-2 rounded-xl text-[13px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#8e63f6] text-white shadow-sm'
                          : 'bg-slate-100 text-[#6e7483] hover:text-[#1e2028]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              <p className="text-[13.5px] font-semibold text-[#6e7483] tabular-nums">
                <span className="text-[#1e2028] font-bold">{filteredJobs.length}</span>{' '}
                {filteredJobs.length === 1 ? 'job' : 'jobs'} found
              </p>
            </div>

            {activeCompany && (
              <div className="mb-5 px-4 py-3 bg-[#f3efff] border border-[#8e63f6]/20 rounded-xl flex items-center justify-between gap-3 text-[13px]">
                <span>
                  Showing open positions from{' '}
                  <strong className="text-[#1e2028]">{activeCompany.name}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateFilters({ ...filters, companyId: undefined })}
                  className="text-[#8e63f6] hover:underline font-semibold flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <X className="w-3.5 h-3.5" /> Clear
                </button>
              </div>
            )}

            {pageJobs.length === 0 ? (
              <div className="py-16 text-center bg-[#faf5f2] rounded-2xl border border-slate-100 px-4">
                <p className="font-display text-[20px] font-bold text-[#1e2028] mb-2">
                  No matching jobs found
                </p>
                <p className="text-[14px] text-[#6e7483] mb-6">
                  Try adjusting your search keywords or removing one of your active filters.
                </p>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="px-7 py-2.5 rounded-xl bg-[#8e63f6] text-white text-[13.5px] font-semibold hover:bg-[#7546e8] cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {pageJobs.map((job) => {
                  const saved = savedJobIds.includes(job.id);
                  return (
                    <article
                      key={job.id}
                      className="group bg-white rounded-2xl border border-slate-100 hover:border-[#8e63f6]/40 hover:shadow-lg hover:shadow-[#8e63f6]/6 p-5 sm:p-6 transition-all flex flex-col sm:flex-row items-start gap-4 sm:gap-5"
                    >
                      <button
                        type="button"
                        onClick={() => navigate('job-detail', { jobId: job.id })}
                        className="cursor-pointer shrink-0"
                      >
                        <CompanyLogo logoKey={job.logoKey} name={job.companyName} className="w-14 h-14 text-[16px]" />
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-start justify-between gap-2 mb-1">
                          <div>
                            <button
                              type="button"
                              onClick={() => onUpdateFilters({ ...filters, companyId: job.companyId })}
                              className="text-[12px] font-semibold text-[#8e63f6] hover:underline cursor-pointer"
                            >
                              {job.companyName}
                            </button>
                            <h2>
                              <button
                                type="button"
                                onClick={() => navigate('job-detail', { jobId: job.id })}
                                className="font-display text-[18px] font-bold text-[#1e2028] group-hover:text-[#8e63f6] transition-colors text-left cursor-pointer leading-snug"
                              >
                                {job.title}
                              </button>
                            </h2>
                          </div>

                          <button
                            type="button"
                            onClick={() => onToggleSave(job.id)}
                            aria-label={saved ? 'Remove saved job' : 'Save job'}
                            className={`p-2 rounded-lg transition-colors cursor-pointer shrink-0 ${
                              saved
                                ? 'text-[#8e63f6] bg-[#f3efff]'
                                : 'text-[#8c93a0] hover:text-[#8e63f6] hover:bg-slate-50'
                            }`}
                          >
                            <Bookmark className="w-4 h-4" fill={saved ? 'currentColor' : 'none'} />
                          </button>
                        </div>

                        <p className="text-[13.5px] text-[#6e7483] leading-relaxed mb-3.5 line-clamp-2">
                          {job.summary}
                        </p>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-[#8c93a0]">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5" /> {job.region}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Briefcase className="w-3.5 h-3.5" /> {job.contractType}
                            </span>
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <Clock className="w-3.5 h-3.5" /> {job.date}
                            </span>
                            <span className="text-[#1e2028] font-medium">
                              {job.educationLevel} · {job.experienceLevel}
                            </span>
                          </div>

                          <div className="flex items-center gap-3">
                            {job.salaryRange && (
                              <span className="font-display text-[14px] font-bold text-[#3b82f6] tabular-nums">
                                {job.salaryRange}
                              </span>
                            )}
                            <button
                              type="button"
                              onClick={() => navigate('job-detail', { jobId: job.id })}
                              className="px-4 py-1.5 rounded-lg bg-[#f3efff] hover:bg-[#8e63f6] text-[#8e63f6] hover:text-white text-[12.5px] font-semibold transition-colors cursor-pointer whitespace-nowrap"
                            >
                              View Role
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            <div className="pt-8 mt-4 flex justify-end">
              <PaginationBar />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
