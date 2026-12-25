import React, { useMemo, useState } from 'react';
import {
  Bell,
  Bookmark,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  FileText,
  LayoutDashboard,
  MapPin,
  Plus,
  Settings,
  Trash2,
} from 'lucide-react';
import type {
  ActiveModal,
  CandidateProfile,
  Job,
  JobAlert,
  JobApplication,
  PageRoute,
  UserAccount,
} from '../types';
import { DashboardShell, KpiCard } from '../components/DashboardShell';
import { CompanyLogo } from '../components/BrandAssets';
import { REGIONS } from '../data/mockData';

interface CandidateDashboardProps {
  user: UserAccount;
  jobs: Job[];
  profiles: CandidateProfile[];
  applications: JobApplication[];
  savedJobIds: string[];
  alerts: JobAlert[];
  onToggleSave: (jobId: string) => void;
  onDeleteAlert: (alertId: string) => void;
  onDeleteProfile: (profileId: string) => void;
  onUpdateProfile: (patch: Partial<UserAccount>) => void;
  onPostCv: (editingProfileId?: string) => void;
  onLogout: () => void;
  navigate: (route: PageRoute, opts?: { jobId?: string }) => void;
  openModal: (modal: ActiveModal) => void;
}

const STATUS_BADGE: Record<JobApplication['status'], string> = {
  Submitted: 'bg-blue-50 text-blue-700',
  'Under Review': 'bg-amber-50 text-amber-700',
  Shortlisted: 'bg-violet-50 text-[#7546e8]',
  Interview: 'bg-emerald-50 text-emerald-700',
  Rejected: 'bg-rose-50 text-rose-700',
};

export const CandidateDashboard: React.FC<CandidateDashboardProps> = ({
  user,
  jobs,
  profiles,
  applications,
  savedJobIds,
  alerts,
  onToggleSave,
  onDeleteAlert,
  onDeleteProfile,
  onUpdateProfile,
  onPostCv,
  onLogout,
  navigate,
  openModal,
}) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [settingsForm, setSettingsForm] = useState({
    name: user.name,
    phone: user.phone || '',
    location: user.location || 'Greater Accra',
  });

  const myApplications = useMemo(
    () =>
      applications.filter(
        (a) =>
          a.applicantId === user.id ||
          a.applicantEmail.toLowerCase() === user.email.toLowerCase(),
      ),
    [applications, user.id, user.email],
  );

  const myProfiles = useMemo(
    () => profiles.filter((p) => p.ownerId === user.id),
    [profiles, user.id],
  );

  const savedJobs = useMemo(
    () => jobs.filter((j) => savedJobIds.includes(j.id)),
    [jobs, savedJobIds],
  );

  const myAlerts = useMemo(
    () => alerts.filter((a) => a.email.toLowerCase() === user.email.toLowerCase()),
    [alerts, user.email],
  );

  const tabs = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'cv', label: 'My CV Profile', icon: FileText, badge: myProfiles.length },
    { id: 'applications', label: 'Applications', icon: Briefcase, badge: myApplications.length },
    { id: 'saved', label: 'Saved Jobs', icon: Bookmark, badge: savedJobs.length },
    { id: 'alerts', label: 'Job Alerts', icon: Bell, badge: myAlerts.length },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    if (!settingsForm.name.trim()) return;
    onUpdateProfile({
      name: settingsForm.name.trim(),
      phone: settingsForm.phone.trim(),
      location: settingsForm.location,
    });
  };

  return (
    <DashboardShell
      user={user}
      title={`Welcome, ${user.name}`}
      subtitle={`Candidate workspace · ${user.email}`}
      accentBadgeClass="bg-[#ede9fe] text-[#6d28d9]"
      tabs={tabs}
      activeTab={activeTab}
      onSelectTab={setActiveTab}
      onLogout={onLogout}
      headerAction={
        <button
          type="button"
          onClick={() => onPostCv()}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13px] font-semibold shadow-sm cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Post CV
        </button>
      }
    >
      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
            <KpiCard label="Applications" value={myApplications.length} hint="Submitted roles" icon={Briefcase} tone="violet" />
            <KpiCard label="Saved Jobs" value={savedJobs.length} hint="Bookmarked openings" icon={Bookmark} tone="blue" />
            <KpiCard label="CV Profiles" value={myProfiles.length} hint={myProfiles.length > 0 ? 'Live in CV Library' : 'Post your first CV'} icon={FileText} tone="emerald" />
            <KpiCard label="Job Alerts" value={myAlerts.length} hint="Active email digests" icon={Bell} tone="amber" />
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-[17px] font-bold text-[#1e2028]">Recent Applications</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('applications')}
                  className="text-[12.5px] font-semibold text-[#8e63f6] hover:underline cursor-pointer"
                >
                  View all
                </button>
              </div>
              {myApplications.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-[13.5px] text-[#6e7483] mb-3">You haven&apos;t applied to any jobs yet.</p>
                  <button
                    type="button"
                    onClick={() => navigate('jobs')}
                    className="px-5 py-2 rounded-xl bg-[#f3efff] hover:bg-[#8e63f6] text-[#8e63f6] hover:text-white text-[13px] font-semibold transition-colors cursor-pointer"
                  >
                    Browse Jobs
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {myApplications.slice(0, 4).map((app) => (
                    <div key={app.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => navigate('job-detail', { jobId: app.jobId })}
                          className="font-semibold text-[13.5px] text-[#1e2028] hover:text-[#8e63f6] truncate block text-left cursor-pointer"
                        >
                          {app.jobTitle}
                        </button>
                        <p className="text-[12px] text-[#8c93a0] truncate">{app.companyName} · {app.createdAt}</p>
                      </div>
                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-md shrink-0 ${STATUS_BADGE[app.status]}`}>
                        {app.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-display text-[17px] font-bold text-[#1e2028]">My CV Visibility</h2>
                <button
                  type="button"
                  onClick={() => setActiveTab('cv')}
                  className="text-[12.5px] font-semibold text-[#8e63f6] hover:underline cursor-pointer"
                >
                  Manage
                </button>
              </div>
              {myProfiles.length === 0 ? (
                <div className="py-8 text-center">
                  <p className="text-[13.5px] text-[#6e7483] mb-3">
                    Publish your anonymized CV so employers in Ghana can discover and invite you.
                  </p>
                  <button
                    type="button"
                    onClick={() => onPostCv()}
                    className="px-5 py-2 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13px] font-semibold cursor-pointer"
                  >
                    Post My CV Now
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {myProfiles.map((p) => (
                    <div key={p.id} className="rounded-xl bg-[#faf5f2] border border-slate-100 p-4">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <p className="font-display font-bold text-[15px] text-[#1e2028]">Profile {p.code}</p>
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                          <CheckCircle2 className="w-3 h-3" /> Live
                        </span>
                      </div>
                      <p className="text-[12.5px] text-[#6e7483]">{p.preferredCategory} · {p.region}</p>
                      <p className="text-[12px] text-[#8c93a0] mt-1 line-clamp-2">{p.skillsSummary}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      {/* MY CV PROFILE */}
      {activeTab === 'cv' && (
        <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="font-display text-[20px] font-bold text-[#1e2028]">My CV Profiles</h2>
              <p className="text-[13px] text-[#6e7483]">Manage the anonymized profiles employers see in the CV Library.</p>
            </div>
            <button
              type="button"
              onClick={() => onPostCv()}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13px] font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Add New CV
            </button>
          </div>

          {myProfiles.length === 0 ? (
            <div className="bg-[#faf5f2] rounded-2xl py-12 text-center">
              <FileText className="w-10 h-10 text-[#8e63f6]/50 mx-auto mb-2" />
              <p className="font-display font-bold text-[17px] text-[#1e2028] mb-1">No CV published yet</p>
              <p className="text-[13px] text-[#6e7483] mb-4">Create your anonymized CV profile to get matched with top employers.</p>
              <button
                type="button"
                onClick={() => onPostCv()}
                className="px-6 py-2.5 rounded-xl bg-[#8e63f6] text-white text-[13px] font-semibold cursor-pointer"
              >
                Post Your CV
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {myProfiles.map((p) => (
                <div key={p.id} className="border border-slate-200 rounded-2xl p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-1 text-[13px] text-[#4b5162]">
                    <div className="flex items-center gap-2">
                      <p className="font-display text-[18px] font-bold text-[#1e2028]">Profile {p.code}</p>
                      <span className="text-[11px] font-bold bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md">
                        {p.availability}
                      </span>
                    </div>
                    <p><strong className="text-[#1e2028]">Category:</strong> {p.preferredCategory} · <strong className="text-[#1e2028]">Region:</strong> {p.region}</p>
                    <p><strong className="text-[#1e2028]">Experience:</strong> {p.experience} · <strong className="text-[#1e2028]">Education:</strong> {p.educationLevel}</p>
                    {p.education[0] && <p>{p.education[0].degree} — {p.education[0].school} ({p.education[0].period})</p>}
                    <p><strong className="text-[#1e2028]">Skills:</strong> {p.skillsList.join(' · ')}</p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openModal({ type: 'cv-detail', profileId: p.id })}
                      className="px-4 py-2 rounded-xl border border-slate-200 hover:border-[#8e63f6] text-[12.5px] font-semibold text-[#1e2028] cursor-pointer"
                    >
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteProfile(p.id)}
                      className="p-2 rounded-xl border border-slate-200 hover:border-rose-300 text-slate-500 hover:text-rose-600 cursor-pointer"
                      aria-label="Delete CV profile"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* APPLICATIONS */}
      {activeTab === 'applications' && (
        <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6">
          <h2 className="font-display text-[20px] font-bold text-[#1e2028] mb-1">My Applications</h2>
          <p className="text-[13px] text-[#6e7483] mb-6">Track live status updates from employers on roles you applied to.</p>

          {myApplications.length === 0 ? (
            <div className="bg-[#faf5f2] rounded-2xl py-12 text-center">
              <Briefcase className="w-10 h-10 text-[#8e63f6]/50 mx-auto mb-2" />
              <p className="font-display font-bold text-[17px] text-[#1e2028] mb-1">No applications submitted</p>
              <p className="text-[13px] text-[#6e7483] mb-4">Explore active jobs across Ghana and apply directly.</p>
              <button
                type="button"
                onClick={() => navigate('jobs')}
                className="px-6 py-2.5 rounded-xl bg-[#8e63f6] text-white text-[13px] font-semibold cursor-pointer"
              >
                Browse Open Jobs
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[13px]">
                <thead className="border-b border-slate-100 text-[12px] text-[#8c93a0] uppercase tracking-wider">
                  <tr>
                    <th className="py-3 pr-4">Job Title</th>
                    <th className="py-3 px-4">Company</th>
                    <th className="py-3 px-4">Applied</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 pl-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {myApplications.map((app) => (
                    <tr key={app.id}>
                      <td className="py-3.5 pr-4 font-semibold text-[#1e2028]">{app.jobTitle}</td>
                      <td className="py-3.5 px-4 text-[#6e7483]">{app.companyName}</td>
                      <td className="py-3.5 px-4 text-[#8c93a0] tabular-nums">{app.createdAt}</td>
                      <td className="py-3.5 px-4">
                        <span className={`inline-block text-[11.5px] font-bold px-2.5 py-1 rounded-md ${STATUS_BADGE[app.status]}`}>
                          {app.status}
                        </span>
                      </td>
                      <td className="py-3.5 pl-4 text-right">
                        <button
                          type="button"
                          onClick={() => navigate('job-detail', { jobId: app.jobId })}
                          className="inline-flex items-center gap-1 text-[#8e63f6] font-semibold hover:underline cursor-pointer"
                        >
                          View <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SAVED JOBS */}
      {activeTab === 'saved' && (
        <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6">
          <h2 className="font-display text-[20px] font-bold text-[#1e2028] mb-1">Saved Jobs</h2>
          <p className="text-[13px] text-[#6e7483] mb-6">Opportunities you bookmarked for later review.</p>

          {savedJobs.length === 0 ? (
            <div className="bg-[#faf5f2] rounded-2xl py-12 text-center">
              <Bookmark className="w-10 h-10 text-[#8e63f6]/50 mx-auto mb-2" />
              <p className="font-display font-bold text-[17px] text-[#1e2028] mb-1">No saved jobs yet</p>
              <button
                type="button"
                onClick={() => navigate('jobs')}
                className="mt-2 px-6 py-2.5 rounded-xl bg-[#8e63f6] text-white text-[13px] font-semibold cursor-pointer"
              >
                Explore Jobs
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {savedJobs.map((job) => (
                <div key={job.id} className="border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-center gap-3.5 min-w-0">
                    <CompanyLogo logoKey={job.logoKey} name={job.companyName} className="w-11 h-11 rounded-xl shrink-0" />
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => navigate('job-detail', { jobId: job.id })}
                        className="font-display font-bold text-[15.5px] text-[#1e2028] hover:text-[#8e63f6] truncate block text-left cursor-pointer"
                      >
                        {job.title}
                      </button>
                      <p className="text-[12.5px] text-[#6e7483] flex items-center gap-2 flex-wrap">
                        <span>{job.companyName}</span>
                        <span className="inline-flex items-center gap-0.5"><MapPin className="w-3 h-3" /> {job.region}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => navigate('job-detail', { jobId: job.id })}
                      className="px-4 py-2 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[12.5px] font-semibold cursor-pointer"
                    >
                      Apply
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleSave(job.id)}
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

      {/* JOB ALERTS */}
      {activeTab === 'alerts' && (
        <div className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <div>
              <h2 className="font-display text-[20px] font-bold text-[#1e2028]">Job Alerts</h2>
              <p className="text-[13px] text-[#6e7483]">Get email digests when matching vacancies go live.</p>
            </div>
            <button
              type="button"
              onClick={() => openModal({ type: 'alert' })}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13px] font-semibold cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Create Alert
            </button>
          </div>
          {myAlerts.length === 0 ? (
            <div className="bg-[#faf5f2] rounded-2xl py-12 text-center">
              <Bell className="w-10 h-10 text-[#8e63f6]/50 mx-auto mb-2" />
              <p className="text-[13.5px] text-[#6e7483]">No email alerts configured yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {myAlerts.map((a) => (
                <div key={a.id} className="border border-slate-200 rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div>
                    <p className="font-semibold text-[14px] text-[#1e2028]">
                      {a.keywords || 'All Roles'} · {a.region}
                    </p>
                    <p className="text-[12px] text-[#6e7483]">
                      {a.category} · {a.frequency} digest to {a.email}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteAlert(a.id)}
                    className="p-2 rounded-xl border border-slate-200 hover:border-rose-300 text-slate-500 hover:text-rose-600 cursor-pointer"
                    aria-label="Delete alert"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SETTINGS */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="bg-white rounded-2xl border border-slate-100 soft-float-shadow p-6 space-y-4">
          <h2 className="font-display text-[20px] font-bold text-[#1e2028]">Account Settings</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[12px] font-semibold text-[#4b5162] mb-1">Full Name</label>
              <input
                type="text"
                required
                value={settingsForm.name}
                onChange={(e) => setSettingsForm({ ...settingsForm, name: e.target.value })}
                className="w-full h-[42px] rounded-xl border border-slate-200 px-3.5 text-[13.5px] focus:outline-none focus:border-[#8e63f6]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#4b5162] mb-1">Email Address</label>
              <input
                type="email"
                disabled
                value={user.email}
                className="w-full h-[42px] rounded-xl border border-slate-100 bg-slate-50 px-3.5 text-[13.5px] text-[#8c93a0]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#4b5162] mb-1">Phone Number</label>
              <input
                type="tel"
                value={settingsForm.phone}
                onChange={(e) => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                placeholder="+233 ..."
                className="w-full h-[42px] rounded-xl border border-slate-200 px-3.5 text-[13.5px] focus:outline-none focus:border-[#8e63f6]"
              />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-[#4b5162] mb-1">Location</label>
              <select
                value={settingsForm.location}
                onChange={(e) => setSettingsForm({ ...settingsForm, location: e.target.value })}
                className="w-full h-[42px] rounded-xl border border-slate-200 px-3 text-[13.5px] bg-white"
              >
                {REGIONS.map((r) => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>
          </div>
          <button
            type="submit"
            className="px-7 py-2.5 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13.5px] font-semibold cursor-pointer"
          >
            Save Changes
          </button>
        </form>
      )}
    </DashboardShell>
  );
};
