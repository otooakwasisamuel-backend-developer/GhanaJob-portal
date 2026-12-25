import React, { useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  CheckCircle2,
  Clock,
  Globe2,
  GraduationCap,
  MapPin,
  Share2,
} from 'lucide-react';
import type { Company, Job, JobFilters, PageRoute, UserAccount } from '../types';
import { CompanyLogo, getJobCoverPhoto } from '../components/BrandAssets';

interface JobDetailPageProps {
  job: Job;
  company?: Company;
  relatedJobs: Job[];
  isSaved: boolean;
  isApplied: boolean;
  onToggleSave: (jobId: string) => void;
  onApply: (
    jobId: string,
    applicantName: string,
    email: string,
    meta?: { phone?: string; cvFileName?: string; coverNote?: string },
  ) => void;
  navigate: (route: PageRoute, opts?: { jobId?: string; filters?: Partial<JobFilters> }) => void;
  user: UserAccount | null;
  onNotify: (msg: string) => void;
}

export const JobDetailPage: React.FC<JobDetailPageProps> = ({
  job,
  company,
  relatedJobs,
  isSaved,
  isApplied,
  onToggleSave,
  onApply,
  navigate,
  user,
  onNotify,
}) => {
  const [showApplyForm, setShowApplyForm] = useState(false);
  const [fullName, setFullName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [cvFileName, setCvFileName] = useState('');
  const [error, setError] = useState('');

  const handleSubmitApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !email.includes('@')) {
      setError('Please enter your full name and a valid email address.');
      return;
    }
    setError('');
    onApply(job.id, fullName.trim(), email.trim(), {
      phone: phone.trim() || undefined,
      cvFileName: cvFileName || undefined,
      coverNote: coverNote.trim() || undefined,
    });
    setShowApplyForm(false);
  };

  return (
    <div className="bg-[#faf5f2]/60 py-10 sm:py-12 min-h-[75vh]">
      <div className="max-w-[1160px] mx-auto px-4 sm:px-6">
        <button
          type="button"
          onClick={() => navigate('jobs')}
          className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-[#6e7483] hover:text-[#8e63f6] mb-6 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Browse Jobs
        </button>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-3xl border border-slate-100 soft-float-shadow overflow-hidden">
              <div className="h-[190px] sm:h-[220px] w-full bg-slate-100 overflow-hidden">
                <img
                  src={getJobCoverPhoto(job.category, -1).src}
                  alt={job.title}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover ${getJobCoverPhoto(job.category, -1).position}`}
                />
              </div>
              <div className="p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-start gap-5 pb-6 border-b border-slate-100">
                <CompanyLogo logoKey={job.logoKey} name={job.companyName} className="w-16 h-16 text-[18px]" />
                <div className="flex-1 min-w-0">
                  <p className="text-[12.5px] font-bold text-[#8e63f6] mb-1">
                    {job.companyName}
                  </p>
                  <h1 className="font-display text-[24px] sm:text-[30px] font-extrabold text-[#1e2028] leading-tight mb-2.5">
                    {job.title}
                  </h1>
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-[#6e7483]">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-4 h-4 text-[#8e63f6]" />
                      {job.region}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Briefcase className="w-4 h-4 text-[#8e63f6]" />
                      {job.contractType}
                    </span>
                    <span className="inline-flex items-center gap-1 tabular-nums">
                      <Clock className="w-4 h-4 text-[#8e63f6]" />
                      Posted {job.date}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 py-5 border-b border-slate-100">
                {isApplied ? (
                  <span className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-[13.5px] font-semibold">
                    <CheckCircle2 className="w-4 h-4" />
                    Application Submitted
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowApplyForm((v) => !v)}
                    className="px-8 py-2.5 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13.5px] font-semibold shadow-sm shadow-[#8e63f6]/25 transition-colors cursor-pointer"
                  >
                    {showApplyForm ? 'Hide Form' : 'Apply Now'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onToggleSave(job.id)}
                  className={`inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl border text-[13.5px] font-semibold transition-colors cursor-pointer ${
                    isSaved
                      ? 'border-[#8e63f6] bg-[#f3efff] text-[#8e63f6]'
                      : 'border-slate-200 bg-white text-[#6e7483] hover:border-[#8e63f6]'
                  }`}
                >
                  <Bookmark className="w-4 h-4" fill={isSaved ? 'currentColor' : 'none'} />
                  {isSaved ? 'Saved' : 'Save Job'}
                </button>

                <button
                  type="button"
                  onClick={() => onNotify('Job link copied to your clipboard.')}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-[#6e7483] hover:border-[#8e63f6] text-[13.5px] font-semibold transition-colors cursor-pointer"
                >
                  <Share2 className="w-4 h-4" />
                  Share
                </button>
              </div>

              {showApplyForm && !isApplied && (
                <form onSubmit={handleSubmitApplication} className="my-6 bg-[#faf5f2] border border-slate-200/70 rounded-2xl p-6 space-y-4">
                  <h2 className="font-display text-[19px] font-bold text-[#1e2028]">
                    Submit Your Application
                  </h2>
                  {error && (
                    <p className="text-[12.5px] text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3.5 py-2">
                      {error}
                    </p>
                  )}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] font-semibold text-[#4b5162] mb-1">Full Name *</label>
                      <input
                        type="text"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        placeholder="Kwame Mensah"
                        className="w-full h-[40px] rounded-xl border border-slate-200 bg-white px-3.5 text-[13.5px] focus:outline-none focus:border-[#8e63f6]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#4b5162] mb-1">Email Address *</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="w-full h-[40px] rounded-xl border border-slate-200 bg-white px-3.5 text-[13.5px] focus:outline-none focus:border-[#8e63f6]"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[12px] font-semibold text-[#4b5162] mb-1">Phone Number</label>
                      <input
                        type="tel"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+233 24 000 0000"
                        className="w-full h-[40px] rounded-xl border border-slate-200 bg-white px-3.5 text-[13.5px] focus:outline-none focus:border-[#8e63f6]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-semibold text-[#4b5162] mb-1">Attach CV</label>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        onChange={(e) => setCvFileName(e.target.files?.[0]?.name || '')}
                        className="w-full text-[12px] text-[#6e7483] file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-[#8e63f6] file:text-white file:text-[12px] file:cursor-pointer"
                      />
                      {cvFileName && <p className="text-[11px] text-emerald-700 mt-1">Selected: {cvFileName}</p>}
                    </div>
                  </div>
                  <div>
                    <label className="block text-[12px] font-semibold text-[#4b5162] mb-1">Cover Note</label>
                    <textarea
                      rows={3}
                      value={coverNote}
                      onChange={(e) => setCoverNote(e.target.value)}
                      placeholder="Briefly share why you are a strong fit..."
                      className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-[13.5px] focus:outline-none focus:border-[#8e63f6]"
                    />
                  </div>
                  <div className="flex justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setShowApplyForm(false)}
                      className="px-5 py-2 rounded-xl border border-slate-200 text-[13px] font-semibold text-[#6e7483] hover:bg-white cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-7 py-2 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13px] font-semibold cursor-pointer"
                    >
                      Send Application
                    </button>
                  </div>
                </form>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 py-6 border-b border-slate-100 text-[13.5px]">
                <div className="flex items-start gap-2.5">
                  <GraduationCap className="w-4 h-4 text-[#8e63f6] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[#8c93a0] text-[11.5px]">Education Level</p>
                    <p className="font-semibold text-[#1e2028]">{job.educationLevel}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Briefcase className="w-4 h-4 text-[#8e63f6] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[#8c93a0] text-[11.5px]">Experience Level</p>
                    <p className="font-semibold text-[#1e2028]">{job.experienceLevel}</p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5">
                  <Globe2 className="w-4 h-4 text-[#8e63f6] mt-0.5 shrink-0" />
                  <div>
                    <p className="text-[#8c93a0] text-[11.5px]">Industry Sector</p>
                    <p className="font-semibold text-[#1e2028]">{job.industry}</p>
                  </div>
                </div>
                {job.salaryRange && (
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-4 h-4 text-[#3b82f6] mt-0.5 shrink-0" />
                    <div>
                      <p className="text-[#8c93a0] text-[11.5px]">Compensation</p>
                      <p className="font-bold text-[#3b82f6]">{job.salaryRange}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-6 space-y-6 text-[14px] leading-relaxed text-[#4b5162]">
                <div>
                  <h2 className="font-display text-[19px] font-bold text-[#1e2028] mb-2">Position Overview</h2>
                  <div className="space-y-2.5">
                    {job.fullDescription.map((p, i) => <p key={i}>{p}</p>)}
                  </div>
                </div>
                <div>
                  <h2 className="font-display text-[19px] font-bold text-[#1e2028] mb-2">Key Responsibilities</h2>
                  <ul className="space-y-2 list-disc list-inside">
                    {job.responsibilities.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </div>
                <div>
                  <h2 className="font-display text-[19px] font-bold text-[#1e2028] mb-2">Required Qualifications</h2>
                  <ul className="space-y-2 list-disc list-inside">
                    {job.requirements.map((r, i) => <li key={i}>{r}</li>)}
                  </ul>
                </div>
                <div>
                  <h2 className="font-display text-[19px] font-bold text-[#1e2028] mb-2">Key Skills &amp; Languages</h2>
                  <p><strong className="text-[#1e2028]">Skills:</strong> {job.skills.join(' · ')}</p>
                  <p className="mt-1"><strong className="text-[#1e2028]">Languages:</strong> {job.languages.join(' · ')}</p>
                </div>
              </div>
              </div>
            </div>
          </div>

          <aside className="space-y-6">
            {company && (
              <div className="bg-white rounded-3xl border border-slate-100 soft-float-shadow p-6">
                <h2 className="font-display text-[17px] font-bold text-[#1e2028] mb-4">About the Employer</h2>
                <div className="flex items-center gap-3 mb-4">
                  <CompanyLogo logoKey={company.logoKey} name={company.name} className="w-12 h-12" />
                  <div className="min-w-0">
                    <p className="font-bold text-[14px] text-[#1e2028] leading-snug">{company.name}</p>
                    <p className="text-[12px] text-[#8e63f6]">{company.shortTag}</p>
                  </div>
                </div>
                <p className="text-[13px] text-[#6e7483] leading-relaxed mb-4">{company.description}</p>
                <div className="space-y-1.5 text-[12.5px] text-[#6e7483] border-t border-slate-100 pt-3 mb-5">
                  <p><strong className="text-[#1e2028]">Region:</strong> {company.region}</p>
                  <p><strong className="text-[#1e2028]">Size:</strong> {company.size}</p>
                  <p><strong className="text-[#1e2028]">Website:</strong> {company.website}</p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('jobs', { filters: { companyId: company.id, query: '' } })}
                  className="w-full py-2.5 rounded-xl bg-[#f3efff] hover:bg-[#8e63f6] text-[#8e63f6] hover:text-white text-[13px] font-semibold transition-colors cursor-pointer"
                >
                  View All Openings
                </button>
              </div>
            )}

            <div className="bg-white rounded-3xl border border-slate-100 soft-float-shadow p-6">
              <h2 className="font-display text-[17px] font-bold text-[#1e2028] mb-4">Similar Roles</h2>
              <div className="divide-y divide-slate-100">
                {relatedJobs.slice(0, 4).map((rj) => (
                  <button
                    key={rj.id}
                    type="button"
                    onClick={() => navigate('job-detail', { jobId: rj.id })}
                    className="w-full py-3 text-left group cursor-pointer"
                  >
                    <p className="text-[13.5px] font-semibold text-[#1e2028] group-hover:text-[#8e63f6] leading-snug mb-0.5">
                      {rj.title}
                    </p>
                    <p className="text-[11.5px] text-[#8c93a0]">
                      {rj.companyName} · {rj.region}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};
