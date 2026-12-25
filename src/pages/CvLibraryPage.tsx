import React, { useMemo, useState } from 'react';
import { Bookmark, Building2, Lock, Plus, Search } from 'lucide-react';
import type { ActiveModal, CandidateProfile, PageRoute, UserAccount } from '../types';
import { EDUCATION_LEVELS, EXPERIENCE_LEVELS, REGIONS } from '../data/mockData';
import { CandidateAvatar } from '../components/BrandAssets';

interface CvLibraryPageProps {
  user: UserAccount | null;
  profiles: CandidateProfile[];
  totalProfilesCount: number;
  shortlistedIds: string[];
  onToggleShortlist: (profileId: string) => void;
  onPostCv: () => void;
  onRequestEmployerAuth: () => void;
  openModal: (modal: ActiveModal) => void;
  navigate: (route: PageRoute) => void;
}

export const CvLibraryPage: React.FC<CvLibraryPageProps> = ({
  user,
  profiles,
  totalProfilesCount,
  shortlistedIds,
  onToggleShortlist,
  onPostCv,
  onRequestEmployerAuth,
  openModal,
  navigate,
}) => {
  const [query, setQuery] = useState('');
  const [experienceFilter, setExperienceFilter] = useState('All');
  const [educationFilter, setEducationFilter] = useState('All');
  const [regionFilter, setRegionFilter] = useState('All');
  const [showShortlistedOnly, setShowShortlistedOnly] = useState(false);

  const canBrowseProfiles = user?.role === 'employer' || user?.role === 'admin';

  const filtered = useMemo(() => {
    if (!canBrowseProfiles) return [];
    const q = query.trim().toLowerCase();
    return profiles.filter((p) => {
      if (showShortlistedOnly && !shortlistedIds.includes(p.id)) return false;
      if (experienceFilter !== 'All' && p.experience !== experienceFilter) return false;
      if (educationFilter !== 'All' && p.educationLevel !== educationFilter) return false;
      if (regionFilter !== 'All' && p.region !== regionFilter) return false;
      if (q) {
        const hay = `${p.code} ${p.industries.join(' ')} ${p.skillsSummary} ${p.education
          .map((e) => `${e.degree} ${e.school}`)
          .join(' ')} ${p.preferredCategory}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [canBrowseProfiles, profiles, query, experienceFilter, educationFilter, regionFilter, showShortlistedOnly, shortlistedIds]);

  return (
    <div className="bg-white min-h-[75vh]">
      <section className="bg-[#faf5f2] border-b border-slate-100 py-12">
        <div className="max-w-[1160px] mx-auto px-4 sm:px-6 text-center">
          <p className="text-[12px] font-bold uppercase tracking-[0.08em] text-[#3b82f6] mb-2">
            Talent Pool
          </p>
          <h1 className="font-display text-[34px] sm:text-[42px] font-extrabold text-[#1e2028] tracking-tight mb-3">
            CV Library
          </h1>
          <p className="text-[14.5px] text-[#6e7483] max-w-[620px] mx-auto mb-7">
            Verified Employers can browse anonymized candidate profiles across Ghana and request contact details directly.
          </p>

          {canBrowseProfiles && (
            <div className="max-w-[860px] mx-auto bg-white rounded-2xl p-2 soft-float-shadow border border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              <div className="relative flex items-center px-3">
                <Search className="w-4 h-4 text-[#949cb0] shrink-0 mr-2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Skills, degree, sector..."
                  className="w-full h-[40px] text-[13px] focus:outline-none bg-transparent"
                />
              </div>

              <select
                value={experienceFilter}
                onChange={(e) => setExperienceFilter(e.target.value)}
                className="h-[40px] rounded-xl bg-slate-50 px-3 text-[13px] text-[#1e2028] cursor-pointer"
              >
                <option value="All">All Experience</option>
                {EXPERIENCE_LEVELS.map((exp) => (
                  <option key={exp} value={exp}>{exp}</option>
                ))}
              </select>

              <select
                value={educationFilter}
                onChange={(e) => setEducationFilter(e.target.value)}
                className="h-[40px] rounded-xl bg-slate-50 px-3 text-[13px] text-[#1e2028] cursor-pointer"
              >
                <option value="All">All Education</option>
                {EDUCATION_LEVELS.map((ed) => (
                  <option key={ed} value={ed}>{ed}</option>
                ))}
              </select>

              <select
                value={regionFilter}
                onChange={(e) => setRegionFilter(e.target.value)}
                className="h-[40px] rounded-xl bg-slate-50 px-3 text-[13px] text-[#1e2028] cursor-pointer"
              >
                <option value="All">All Regions</option>
                {REGIONS.map((reg) => (
                  <option key={reg} value={reg}>{reg}</option>
                ))}
              </select>
            </div>
          )}
        </div>
      </section>

      <div className="max-w-[980px] mx-auto px-4 sm:px-6 py-12">
        {!canBrowseProfiles ? (
          <div className="bg-[#faf5f2] border border-slate-100 rounded-3xl p-8 sm:p-12 text-center max-w-[680px] mx-auto space-y-5">
            <div className="w-14 h-14 rounded-2xl bg-[#f3efff] text-[#8e63f6] flex items-center justify-center mx-auto">
              <Lock className="w-7 h-7" />
            </div>
            <div className="space-y-2">
              <h2 className="font-display text-[24px] sm:text-[28px] font-extrabold text-[#1e2028]">
                Employer Access Only
              </h2>
              <p className="text-[14.5px] text-[#6e7483] leading-relaxed">
                To protect candidate privacy, only signed-in <strong>Employer</strong> accounts can view anonymized Candidate Profiles ({totalProfilesCount} currently available) and request contact details.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={onRequestEmployerAuth}
                className="px-6 py-3 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13.5px] font-semibold inline-flex items-center gap-2 shadow-sm shadow-[#8e63f6]/25 cursor-pointer"
              >
                <Building2 className="w-4 h-4" />
                Sign In / Sign Up as Employer
              </button>
              <button
                type="button"
                onClick={onPostCv}
                className="px-6 py-3 rounded-xl bg-white border border-slate-200 hover:border-[#8e63f6] text-[#1e2028] hover:text-[#8e63f6] text-[13.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Post Your CV
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
              <div className="flex items-center gap-3">
                <p className="font-display text-[20px] font-extrabold text-[#1e2028] tabular-nums">
                  {filtered.length} Candidate {filtered.length === 1 ? 'Profile' : 'Profiles'}
                </p>
                <button
                  type="button"
                  onClick={() => setShowShortlistedOnly((v) => !v)}
                  className={`px-4 py-1.5 rounded-xl border text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                    showShortlistedOnly
                      ? 'bg-[#8e63f6] text-white border-[#8e63f6]'
                      : 'bg-white text-[#6e7483] border-slate-200 hover:border-[#8e63f6]'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" fill={showShortlistedOnly ? 'currentColor' : 'none'} />
                  Shortlisted ({shortlistedIds.length})
                </button>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => navigate('employers')}
                  className="px-4 py-2 rounded-xl border border-slate-200 hover:border-[#8e63f6] text-[#1e2028] hover:text-[#8e63f6] text-[12.5px] font-semibold transition-colors cursor-pointer"
                >
                  Employer Plans
                </button>
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="bg-[#faf5f2] rounded-2xl py-14 text-center">
                <p className="font-display text-[19px] font-bold text-[#1e2028] mb-2">
                  No candidate profiles match your current criteria.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setExperienceFilter('All');
                    setEducationFilter('All');
                    setRegionFilter('All');
                    setShowShortlistedOnly(false);
                  }}
                  className="text-[13px] font-semibold text-[#8e63f6] underline cursor-pointer"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="space-y-4">
                {filtered.map((profile, idx) => {
                  const saved = shortlistedIds.includes(profile.id);
                  return (
                    <article
                      key={profile.id}
                      className="bg-white border border-slate-100 hover:border-[#8e63f6]/40 hover:shadow-lg hover:shadow-[#8e63f6]/6 rounded-2xl p-6 transition-all flex flex-col sm:flex-row items-start gap-5"
                    >
                      <button
                        type="button"
                        onClick={() => openModal({ type: 'cv-detail', profileId: profile.id })}
                        className="cursor-pointer shrink-0"
                      >
                        <CandidateAvatar size="md" variant={idx} />
                      </button>

                      <div className="flex-1 min-w-0 text-[13px] leading-relaxed text-[#6e7483]">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                          <button
                            type="button"
                            onClick={() => openModal({ type: 'cv-detail', profileId: profile.id })}
                            className="font-display text-[18px] font-bold text-[#1e2028] hover:text-[#8e63f6] cursor-pointer"
                          >
                            Profile {profile.code}
                          </button>
                          <span className="text-[12px] text-[#8c93a0]">
                            {profile.region} · {profile.availability}
                          </span>
                        </div>

                        <p>
                          <strong className="text-[#1e2028]">Experience:</strong> {profile.experience}
                          <span className="mx-2">·</span>
                          <strong className="text-[#1e2028]">Education:</strong> {profile.educationLevel}
                        </p>
                        {profile.education[0] && (
                          <p className="text-[#4b5162]">
                            {profile.education[0].degree} — {profile.education[0].school}
                          </p>
                        )}
                        <p className="mt-1">
                          <strong className="text-[#1e2028]">Skills:</strong> {profile.skillsSummary}
                        </p>

                        <div className="flex flex-wrap items-center gap-2.5 mt-4">
                          <button
                            type="button"
                            onClick={() => openModal({ type: 'cv-detail', profileId: profile.id })}
                            className="px-5 py-2 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[12.5px] font-semibold cursor-pointer"
                          >
                            View Profile
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleShortlist(profile.id)}
                            className={`px-4 py-2 rounded-xl border text-[12.5px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                              saved
                                ? 'bg-[#f3efff] text-[#8e63f6] border-[#8e63f6]'
                                : 'bg-white text-[#6e7483] border-slate-200 hover:border-[#8e63f6]'
                            }`}
                          >
                            <Bookmark className="w-3.5 h-3.5" fill={saved ? 'currentColor' : 'none'} />
                            {saved ? 'Shortlisted' : 'Shortlist'}
                          </button>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};
