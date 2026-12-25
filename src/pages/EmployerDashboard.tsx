import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  Briefcase,
  Building2,
  CheckCircle2,
  CreditCard,
  LayoutDashboard,
  PauseCircle,
  PlayCircle,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import type {
  ActiveModal,
  ApplicationStatus,
  CandidateProfile,
  Job,
  JobApplication,
  JobStatus,
  PageRoute,
  UserAccount,
} from '../types';
import { DashboardShell, KpiCard } from '../components/DashboardShell';
import { INDUSTRIES, REGIONS } from '../data/mockData';
import { CandidateAvatar } from '../components/BrandAssets';

interface EmployerDashboardProps {
  user: UserAccount;
  jobs: Job[];
  profiles: CandidateProfile[];
  applications: JobApplication[];
  shortlistedIds: string[];
  onToggleShortlist: (profileId: string) => void;
  onPostJob: () => void;
  onUpdateJobStatus: (jobId: string, status: JobStatus) => void;
  onDeleteJob: (jobId: string) => void;
  onUpdateApplicationStatus: (appId: string, status: ApplicationStatus) => void;
  onUpdateProfile: (patch: Partial<UserAccount>) => void;
  onLogout: () => void;
  navigate: (route: PageRoute, opts?: { jobId?: string; scrollTo?: string }) => void;
  openModal: (modal: ActiveModal) => void;
}

const JOB_STATUS_STYLE: Record<JobStatus, string> = {
  active: 'bg-emerald-50 text-emerald-700',
  paused: 'bg-amber-50 text-amber-700',
  pending: 'bg-blue-50 text-blue-700',
  closed: 'bg-slate-100 text-slate-600',
};

export const EmployerDashboard: React.FC<EmployerDashboardProps> = ({
  user,
  jobs,
  profiles,
  applications,
  shortlistedIds,
  onToggleShortlist,
  onPostJob,
  onUpdateJobStatus,
  onDeleteJob,
  onUpdateApplicationStatus,
  onUpdateProfile,
  onLogout,
  navigate,
  openModal,
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [companyForm, setCompanyForm] = useState({
    companyName: user.companyName || '',
    companyIndustry: user.companyIndustry || INDUSTRIES[0],
    location: user.location || 'Greater Accra',
    companyWebsite: user.companyWebsite || '',
    companyDescription: user.companyDescription || '',
  });

  const myJobs = useMemo(
    () =>
      jobs.filter(
        (j) =>
          j.ownerId === user.id ||
          (user.companyName &&
            j.companyName.toLowerCase() === user.companyName.toLowerCase()),
      ),
    [jobs, user.id, user.companyName],
  );

  const myJobIds = useMemo(() => new Set(myJobs.map((j) => j.id)), [myJobs]);
  const myApplicants = useMemo(
    () => applications.filter((a) => myJobIds.has(a.jobId)),
    [applications, myJobIds],
  );

  const shortlistedProfiles = useMemo(
    () => profiles.filter((p) => shortlistedIds.includes(p.id)),
    [profiles, shortlistedIds],
  );

  const activeCount = myJobs.filter((j) => (j.status || 'active') === 'active').length;

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'jobs', label: 'My Jobs', icon: Briefcase, badge: myJobs.length },
    { id: 'applicants', label: 'Applicants', icon: Users, badge: myApplicants.length },
    { id: 'shortlisted', label: 'Shortlisted CVs', icon: Bookmark, badge: shortlistedProfiles.length },
    { id: 'company', label: 'Company Profile', icon: Building2 },
    { id: 'plans', label: 'Plans & Billing', icon: CreditCard },
  ];

  const handleSaveCompany = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      companyName: companyForm.companyName.trim() || user.companyName,
      companyIndustry: companyForm.companyIndustry,
      location: companyForm.location,
      companyWebsite: companyForm.companyWebsite.trim(),
      companyDescription: companyForm.companyDescription.trim(),
    });
  };

  return (
    <DashboardShell
      user={user}
      title={user.companyName || `${user.name}'s Hiring Hub`}
      subtitle={`Employer workspace · ${user.email}`}
      accentBadgeClass="bg-blue-50 text-blue-700"
      tabs={tabs}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onLogout={onLogout}
      headerAction={
        <button
          type="button"
          onClick={onPostJob}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13px] font-semibold shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Post a Job
        </button>
      }
    >
      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard label="My Job Posts" value={myJobs.length} hint="Total vacancies created" icon={Briefcase} tone="violet" />
            <KpiCard label="Active Listings" value={activeCount} hint="Visible to candidates" icon={CheckCircle2} tone="emerald" />
            <KpiCard label="Applicants" value={myApplicants.length} hint="Across all my roles" icon={Users} tone="blue" />
            <KpiCard label="Shortlisted CVs" value={shortlistedProfiles.length} hint="Saved talent profiles" icon={Bookmark} tone="amber" />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-[17px] font-bold text-[#1e2028]">Recent Job Postings</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('jobs')}
                  className="text-[12.5px] font-semibold text-[#8e63f6] hover:underline cursor-pointer"
                >
                  Manage all
                </button>
              </div>
              {myJobs.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-[13.5px] text-[#6e7483] mb-3">Publish your first role to start receiving applications.</p>
                  <button
                    type="button"
                    onClick={onPostJob}
                    className="px-5 py-2 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13px] font-semibold cursor-pointer"
                  >
                    Post a Free Job
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {myJobs.slice(0, 4).map((job) => {
                    const st = job.status || 'active';
                    const appCount = myApplicants.filter((a) => a.jobId === job.id).length;
                    return (
                      <div key={job.id} className="py-3 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <button
                            type="button"
                            onClick={() => navigate('job-detail', { jobId: job.id })}
                            className="font-semibold text-[13.5px] text-[#1e2028] hover:text-[#8e63f6] truncate block text-left cursor-pointer"
                          >
                            {job.title}
                          </button>
                          <p className="text-[12px] text-[#8c93a0]">{job.region} · {appCount} applicant{appCount === 1 ? '' : 's'}</p>
                        </div>
                        <span className={`text-[11px] font-bold px-2.5 py-1 rounded-md capitalize shrink-0 ${JOB_STATUS_STYLE[st]}`}>
                          {st}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-[17px] font-bold text-[#1e2028]">Latest Applicants</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('applicants')}
                  className="text-[12.5px] font-semibold text-[#8e63f6] hover:underline cursor-pointer"
                >
                  Review all
                </button>
              </div>
              {myApplicants.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-[13.5px] text-[#6e7483] mb-3">Applications to your posted roles will appear here.</p>
                  <button
                    type="button"
                    onClick={() => navigate('cvs')}
                    className="px-5 py-2 rounded-xl bg-[#f3efff] hover:bg-[#8e63f6] text-[#8e63f6] hover:text-white text-[13px] font-semibold transition-colors cursor-pointer"
                  >
                    Browse CV Library
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {myApplicants.slice(0, 4).map((app) => (
                    <div key={app.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-semibold text-[13.5px] text-[#1e2028] truncate">{app.applicantName}</p>
                        <p className="text-[12px] text-[#8c93a0] truncate">{app.jobTitle}</p>
                      </div>
                      <span className="text-[11px] font-bold px-2.5 py-1 rounded-md bg-[#f3efff] text-[#8e63f6] shrink-0">
                        {app.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* MY JOBS */}
      {activeTab === 'jobs' && (
        <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="font-display text-[20px] font-bold text-[#1e2028]">My Job Postings</h2>
              <p className="text-[13px] text-[#6e7483]">Pause, reactivate, or remove your published vacancies.</p>
            </div>
            <button
              type="button"
              onClick={onPostJob}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13px] font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Post New Job
            </button>
          </div>

          {myJobs.length === 0 ? (
            <div className="bg-[#faf5f2] rounded-2xl py-12 text-center">
              <Briefcase className="w-10 h-10 text-[#8e63f6]/50 mx-auto mb-2" />
              <p className="font-display font-bold text-[17px] text-[#1e2028] mb-1">No jobs posted yet</p>
              <p className="text-[13px] text-[#6e7483] mb-4">Get started with up to 3 free Basic job ads every month.</p>
              <button
                type="button"
                onClick={onPostJob}
                className="px-6 py-2.5 rounded-xl bg-[#8e63f6] text-white text-[13px] font-semibold cursor-pointer"
              >
                Post Your First Job
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {myJobs.map((job) => {
                const st = job.status || 'active';
                const appCount = myApplicants.filter((a) => a.jobId === job.id).length;
                return (
                  <div key={job.id} className="border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <button
                          type="button"
                          onClick={() => navigate('job-detail', { jobId: job.id })}
                          className="font-display font-bold text-[16px] text-[#1e2028] hover:text-[#8e63f6] cursor-pointer"
                        >
                          {job.title}
                        </button>
                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-md capitalize ${JOB_STATUS_STYLE[st]}`}>
                          {st}
                        </span>
                      </div>
                      <p className="text-[12.5px] text-[#6e7483]">
                        {job.region} · {job.contractType} · Posted {job.date} · <strong>{appCount}</strong> applicant{appCount === 1 ? '' : 's'}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {st !== 'pending' && (
                        <button
                          type="button"
                          onClick={() => onUpdateJobStatus(job.id, st === 'active' ? 'paused' : 'active')}
                          className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl border border-slate-200 hover:border-[#8e63f6] text-[12.5px] font-semibold text-[#1e2028] cursor-pointer"
                        >
                          {st === 'active' ? (
                            <>
                              <PauseCircle className="w-4 h-4 text-amber-600" /> Pause
                            </>
                          ) : (
                            <>
                              <PlayCircle className="w-4 h-4 text-emerald-600" /> Activate
                            </>
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => onDeleteJob(job.id)}
                        className="p-2 rounded-xl border border-slate-200 hover:border-rose-300 text-slate-500 hover:text-rose-600 cursor-pointer"
                        aria-label="Delete job"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* APPLICANTS */}
      {activeTab === 'applicants' && (
        <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6">
          <h2 className="font-display text-[20px] font-bold text-[#1e2028] mb-1">Applicants</h2>
          <p className="text-[13px] text-[#6e7483] mb-6">Update candidate review stages to keep your pipeline organized.</p>

          {myApplicants.length === 0 ? (
            <div className="bg-[#faf5f2] rounded-2xl py-12 text-center text-[13.5px] text-[#6e7483]">
              No applicants yet for your posted roles.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead className="border-b border-slate-100 text-[12px] text-[#8c93a0] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 pr-4">Candidate</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 pl-4">Stage</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myApplicants.map((app) => (
                    <tr key={app.id}>
                      <td className="py-3.5 pr-4">
                        <p className="font-semibold text-[#1e2028]">{app.applicantName}</p>
                        <p className="text-[11.5px] text-[#8c93a0]">{app.applicantEmail}</p>
                      </td>
                      <td className="py-3.5 px-4 text-[#4b5162]">{app.jobTitle}</td>
                      <td className="py-3.5 px-4 text-[#8c93a0] tabular-nums">{app.createdAt}</td>
                      <td className="py-3.5 pl-4">
                        <select
                          value={app.status}
                          onChange={(e) => onUpdateApplicationStatus(app.id, e.target.value as ApplicationStatus)}
                          className="h-[34px] rounded-lg border border-slate-200 px-2.5 text-[12.5px] font-medium bg-white cursor-pointer"
                        >
                          {(['Submitted', 'Under Review', 'Shortlisted', 'Interview', 'Rejected'] as ApplicationStatus[]).map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SHORTLISTED CVS */}
      {activeTab === 'shortlisted' && (
        <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="font-display text-[20px] font-bold text-[#1e2028]">Shortlisted CVs</h2>
              <p className="text-[13px] text-[#6e7483]">Candidates you saved from the CV Library.</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('cvs')}
              className="px-4 py-2 rounded-xl bg-[#f3efff] text-[#8e63f6] text-[13px] font-semibold cursor-pointer"
            >
              Browse CV Library
            </button>
          </div>
          {shortlistedProfiles.length === 0 ? (
            <div className="bg-[#faf5f2] rounded-2xl py-12 text-center text-[13.5px] text-[#6e7483]">
              No shortlisted CVs yet.
            </div>
          ) : (
            <div className="space-y-3">
              {shortlistedProfiles.map((p, idx) => (
                <div key={p.id} className="border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <CandidateAvatar size="sm" variant={idx} />
                    <div className="min-w-0">
                      <p className="font-display font-bold text-[15.5px] text-[#1e2028]">Profile {p.code}</p>
                      <p className="text-[12.5px] text-[#6e7483] truncate">
                        {p.preferredCategory} · {p.experience} · {p.region}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openModal({ type: 'cv-detail', profileId: p.id })}
                      className="px-4 py-2 rounded-xl bg-[#8e63f6] text-white text-[12.5px] font-semibold cursor-pointer"
                    >
                      View
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleShortlist(p.id)}
                      className="px-3.5 py-2 rounded-xl border border-slate-200 hover:border-rose-300 text-[12.5px] font-semibold text-[#6e7483] hover:text-rose-600 cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* COMPANY PROFILE */}
      {activeTab === 'company' && (
        <form onSubmit={handleSaveCompany} className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6 space-y-4">
          <h2 className="font-display text-[20px] font-bold text-[#1e2028]">Company Profile</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-semibold text-[#4b5162] mb-1">Company Name</label>
              <input
                type="text"
                required
                value={companyForm.companyName}
                onChange={(e) => setCompanyForm({ ...companyForm, companyName: e.target.value })}
                className="w-full h-[42px] rounded-xl border border-slate-200 px-3.5 text-[13.5px] focus:outline-none focus:border-[#8e63f6]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#4b5162] mb-1">Industry Sector</label>
              <select
                value={companyForm.companyIndustry}
                onChange={(e) => setCompanyForm({ ...companyForm, companyIndustry: e.target.value })}
                className="w-full h-[42px] rounded-xl border border-slate-200 px-3 text-[13.5px] bg-white"
              >
                {INDUSTRIES.map((i) => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#4b5162] mb-1">Headquarters Region</label>
              <select
                value={companyForm.location}
                onChange={(e) => setCompanyForm({ ...companyForm, location: e.target.value })}
                className="w-full h-[42px] rounded-xl border border-slate-200 px-3 text-[13.5px] bg-white"
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#4b5162] mb-1">Website</label>
              <input
                type="text"
                value={companyForm.companyWebsite}
                onChange={(e) => setCompanyForm({ ...companyForm, companyWebsite: e.target.value })}
                placeholder="https://yourcompany.com"
                className="w-full h-[42px] rounded-xl border border-slate-200 px-3.5 text-[13.5px] focus:outline-none focus:border-[#8e63f6]"
              />
            </div>
          </div>
          <div>
            <label className="block text-[12px] font-semibold text-[#4b5162] mb-1">About Your Company</label>
            <textarea
              rows={3}
              value={companyForm.companyDescription}
              onChange={(e) => setCompanyForm({ ...companyForm, companyDescription: e.target.value })}
              placeholder="Tell job seekers about your mission, culture, and team..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-[13.5px] focus:outline-none focus:border-[#8e63f6]"
            />
          </div>
          <button
            type="submit"
            className="px-7 py-2.5 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13.5px] font-semibold cursor-pointer"
          >
            Save Company Profile
          </button>
        </form>
      )}

      {/* PLANS & BILLING */}
      {activeTab === 'plans' && (
        <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6 space-y-5">
          <h2 className="font-display text-[20px] font-bold text-[#1e2028]">Plans &amp; Billing</h2>
          <div className="rounded-2xl bg-[#faf5f2] border border-slate-200/70 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#0c567d] bg-blue-50 px-2.5 py-0.5 rounded-md">
                Current Tier
              </span>
              <h3 className="font-display text-[22px] font-extrabold text-[#1e2028] mt-2">Basic Job Ads (Free)</h3>
              <p className="text-[13px] text-[#6e7483] mt-1">
                Includes up to 3 active job postings per month. Upgrade anytime for featured placement or unlimited postings.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('employers', { scrollTo: 'pricing-section' })}
              className="px-6 py-2.5 rounded-xl bg-[#b80c24] hover:bg-[#96091d] text-white text-[13.5px] font-semibold cursor-pointer whitespace-nowrap shrink-0"
            >
              View Upgrade Plans
            </button>
          </div>
        </div>
      )}
    </DashboardShell>
  );
};
