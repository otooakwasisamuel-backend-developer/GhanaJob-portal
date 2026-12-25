import React, { useEffect, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  X,
} from 'lucide-react';
import type {
  ActiveModal,
  CandidateProfile,
  Job,
  JobAlert,
  UserAccount,
} from '../types';
import {
  CONTRACT_TYPES,
  EDUCATION_LEVELS,
  EXPERIENCE_LEVELS,
  INDUSTRIES,
  JOB_CATEGORIES,
  REGIONS,
} from '../data/mockData';
import { CandidateAvatar } from './BrandAssets';

interface ModalsProps {
  modal: ActiveModal;
  onClose: () => void;
  onCreateAlert: (alert: Omit<JobAlert, 'id' | 'createdAt'>) => void;
  onCreateProfile: (profile: Omit<CandidateProfile, 'id' | 'code'>, editingProfileId?: string) => void;
  onCreateJob: (job: Omit<Job, 'id' | 'date'>) => void;
  onRequestContact: (profileId: string, message?: string) => Promise<boolean>;
  profiles: CandidateProfile[];
  shortlistedIds: string[];
  onToggleShortlist: (profileId: string) => void;
  onNotify: (msg: string) => void;
  user: UserAccount | null;
}

export const Modals: React.FC<ModalsProps> = ({
  modal,
  onClose,
  onCreateAlert,
  onCreateProfile,
  onCreateJob,
  onRequestContact,
  profiles,
  shortlistedIds,
  onToggleShortlist,
  onNotify,
  user,
}) => {
  const [contactRequestNote, setContactRequestNote] = useState('');
  const [requestSubmitting, setRequestSubmitting] = useState(false);
  const [alertForm, setAlertForm] = useState({
    keywords: '',
    category: JOB_CATEGORIES[0],
    region: 'Greater Accra',
    frequency: 'Daily' as 'Daily' | 'Weekly',
    email: user?.email || '',
  });

  const [cvForm, setCvForm] = useState({
    experience: '2 to 5 years',
    educationLevel: 'Bachelor',
    degree: '',
    school: '',
    period: '2020 - 2024',
    region: 'Greater Accra',
    preferredCategory: JOB_CATEGORIES[0],
    industry: INDUSTRIES[0],
    languages: 'English (fluent)',
    skills: '',
    summaryNote: '',
  });

  const [jobForm, setJobForm] = useState({
    title: '',
    companyName: user?.companyName || '',
    category: JOB_CATEGORIES[0],
    industry: INDUSTRIES[0],
    region: 'Greater Accra',
    educationLevel: 'Bachelor',
    experienceLevel: '2 to 5 years',
    contractType: 'Permanent contract',
    salaryRange: '',
    summary: '',
    skills: '',
  });

  const [contactForm, setContactForm] = useState({
    name: user?.name || '',
    company: user?.companyName || '',
    email: user?.email || '',
    phone: '',
    message: '',
  });

  useEffect(() => {
    if (!modal) return;
    if (modal.type === 'alert') {
      setAlertForm((prev) => ({
        ...prev,
        keywords: modal.prefillKeyword ?? prev.keywords,
        email: user?.email || prev.email,
      }));
    }
    if (modal.type === 'post-cv') {
      const existing = modal.editingProfileId
        ? profiles.find((p) => p.id === modal.editingProfileId)
        : undefined;
      if (existing) {
        setCvForm({
          experience: existing.experience,
          educationLevel: existing.educationLevel,
          degree: existing.education[0]?.degree || '',
          school: existing.education[0]?.school || '',
          period: existing.education[0]?.period || '2020 - 2024',
          region: existing.region,
          preferredCategory: existing.preferredCategory,
          industry: existing.industries[0] || INDUSTRIES[0],
          languages: existing.languages.join(', '),
          skills: existing.skillsList.join(', '),
          summaryNote: existing.summaryNote,
        });
      }
    }
    if (modal.type === 'post-job') {
      setJobForm((prev) => ({
        ...prev,
        companyName: user?.companyName || prev.companyName,
      }));
    }
    if (modal.type === 'cv-detail') {
      setContactRequestNote('');
    }
    if (modal.type === 'contact') {
      setContactForm((prev) => ({
        ...prev,
        name: user?.name || prev.name,
        company: user?.companyName || prev.company,
        email: user?.email || prev.email,
      }));
    }
  }, [modal, user, profiles]);

  if (!modal) return null;

  const Backdrop: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <div
      className="fixed inset-0 z-50 bg-slate-950/55 backdrop-blur-[1px] flex items-center justify-center p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      {children}
    </div>
  );

  // Email Alert Modal
  if (modal.type === 'alert') {
    return (
      <Backdrop>
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[460px] overflow-hidden animate-modal-in">
          <div className="bg-[#8e63f6] text-white px-6 py-4 flex items-center justify-between">
            <h2 className="font-display text-[20px] font-bold">Activate Email Job Alert</h2>
            <button type="button" onClick={onClose} className="p-1 hover:bg-white/15 rounded cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!alertForm.email.includes('@')) return;
              onCreateAlert(alertForm);
              onClose();
            }}
            className="p-6 space-y-4"
          >
            <div>
              <label className="block text-[12px] font-semibold text-slate-700 mb-1">Keywords (optional)</label>
              <input
                type="text"
                value={alertForm.keywords}
                onChange={(e) => setAlertForm({ ...alertForm, keywords: e.target.value })}
                placeholder="e.g. Accountant, Python, Sales Manager"
                className="w-full h-[38px] rounded-[4px] border border-slate-300 px-3 text-[13px]"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Job Category</label>
                <select
                  value={alertForm.category}
                  onChange={(e) => setAlertForm({ ...alertForm, category: e.target.value })}
                  className="w-full h-[38px] rounded-[4px] border border-slate-300 px-2.5 text-[12.5px] bg-white"
                >
                  {JOB_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Region</label>
                <select
                  value={alertForm.region}
                  onChange={(e) => setAlertForm({ ...alertForm, region: e.target.value })}
                  className="w-full h-[38px] rounded-[4px] border border-slate-300 px-2.5 text-[12.5px] bg-white"
                >
                  {REGIONS.map((r) => <option key={r}>{r}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  value={alertForm.email}
                  onChange={(e) => setAlertForm({ ...alertForm, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full h-[38px] rounded-[4px] border border-slate-300 px-3 text-[13px]"
                />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Frequency</label>
                <select
                  value={alertForm.frequency}
                  onChange={(e) => setAlertForm({ ...alertForm, frequency: e.target.value as 'Daily' | 'Weekly' })}
                  className="w-full h-[38px] rounded-[4px] border border-slate-300 px-2.5 text-[12.5px] bg-white"
                >
                  <option value="Daily">Daily digest</option>
                  <option value="Weekly">Weekly digest</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13px] font-semibold cursor-pointer"
            >
              Save &amp; Activate Alert
            </button>
          </form>
        </div>
      </Backdrop>
    );
  }

  // 4. Post Your CV Modal
  if (modal.type === 'post-cv') {
    return (
      <Backdrop>
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[560px] max-h-[90vh] flex flex-col overflow-hidden animate-modal-in">
          <div className="bg-[#1e2028] text-white px-6 py-4 flex items-center justify-between">
            <h2 className="font-display text-[20px] font-bold">Post Your CV to the Library</h2>
            <button type="button" onClick={onClose} className="p-1 hover:bg-white/15 rounded cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!cvForm.degree.trim() || !cvForm.school.trim()) return;
              const skillsArr = cvForm.skills
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
              onCreateProfile({
                experience: cvForm.experience,
                industries: [cvForm.industry],
                educationLevel: cvForm.educationLevel,
                education: [{ degree: cvForm.degree.trim(), school: cvForm.school.trim(), period: cvForm.period }],
                languages: cvForm.languages.split(',').map((l) => l.trim()).filter(Boolean),
                skillsSummary: cvForm.skills.trim() || 'Communication, teamwork, and analytical problem solving.',
                skillsList: skillsArr.length > 0 ? skillsArr : ['Communication', 'Teamwork'],
                region: cvForm.region,
                preferredCategory: cvForm.preferredCategory,
                availability: 'Immediately available',
                summaryNote: cvForm.summaryNote.trim() || 'Motivated candidate ready for new opportunities in Ghana.',
              }, modal.editingProfileId);
              onClose();
            }}
            className="p-6 overflow-y-auto space-y-4 text-[13px]"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Work Experience</label>
                <select value={cvForm.experience} onChange={(e) => setCvForm({ ...cvForm, experience: e.target.value })} className="w-full h-[38px] rounded border border-slate-300 px-2.5 bg-white">
                  {EXPERIENCE_LEVELS.map((e) => <option key={e}>{e}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Highest Education</label>
                <select value={cvForm.educationLevel} onChange={(e) => setCvForm({ ...cvForm, educationLevel: e.target.value })} className="w-full h-[38px] rounded border border-slate-300 px-2.5 bg-white">
                  {EDUCATION_LEVELS.map((e) => <option key={e}>{e}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Degree / Qualification *</label>
                <input required type="text" value={cvForm.degree} onChange={(e) => setCvForm({ ...cvForm, degree: e.target.value })} placeholder="BSc Computer Science" className="w-full h-[38px] rounded border border-slate-300 px-3" />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Institution *</label>
                <input required type="text" value={cvForm.school} onChange={(e) => setCvForm({ ...cvForm, school: e.target.value })} placeholder="University of Ghana, Legon" className="w-full h-[38px] rounded border border-slate-300 px-3" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Region</label>
                <select value={cvForm.region} onChange={(e) => setCvForm({ ...cvForm, region: e.target.value })} className="w-full h-[38px] rounded border border-slate-300 px-2.5 bg-white">
                  {REGIONS.map((r) => <option key={r}>{r}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Primary Industry</label>
                <select value={cvForm.industry} onChange={(e) => setCvForm({ ...cvForm, industry: e.target.value })} className="w-full h-[38px] rounded border border-slate-300 px-2.5 bg-white">
                  {INDUSTRIES.map((i) => <option key={i}>{i}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-slate-700 mb-1">Key Skills (comma separated)</label>
              <input type="text" value={cvForm.skills} onChange={(e) => setCvForm({ ...cvForm, skills: e.target.value })} placeholder="Excel, Financial Modeling, React, Sales" className="w-full h-[38px] rounded border border-slate-300 px-3" />
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-slate-700 mb-1">Short Profile Summary</label>
              <textarea rows={2} value={cvForm.summaryNote} onChange={(e) => setCvForm({ ...cvForm, summaryNote: e.target.value })} placeholder="Summarize your experience and career goals..." className="w-full rounded border border-slate-300 px-3 py-2" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-full bg-[#1e2028] hover:bg-[#111319] text-white text-[13.5px] font-semibold cursor-pointer">
              Publish Anonymized CV Profile
            </button>
          </form>
        </div>
      </Backdrop>
    );
  }

  // 5. Post a Job Offer Modal
  if (modal.type === 'post-job') {
    return (
      <Backdrop>
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[580px] max-h-[90vh] flex flex-col overflow-hidden animate-modal-in">
          <div className="bg-[#8e63f6] text-white px-6 py-4 flex items-center justify-between">
            <h2 className="font-display text-[20px] font-bold">Post a Free Basic Job Offer</h2>
            <button type="button" onClick={onClose} className="p-1 hover:bg-white/15 rounded cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!jobForm.title.trim() || !jobForm.companyName.trim() || !jobForm.summary.trim()) return;
              const skillsList = jobForm.skills
                .split(',')
                .map((s) => s.trim())
                .filter(Boolean);
              onCreateJob({
                title: jobForm.title.trim(),
                companyId: 'custom-employer',
                companyName: jobForm.companyName.trim().toUpperCase(),
                logoKey: 'custom',
                summary: jobForm.summary.trim(),
                fullDescription: [jobForm.summary.trim()],
                responsibilities: [
                  'Deliver high-quality execution aligned with team goals.',
                  'Collaborate closely with cross-functional leadership.',
                ],
                requirements: [
                  `${jobForm.educationLevel} qualification in a relevant discipline.`,
                  `${jobForm.experienceLevel} of relevant experience.`,
                ],
                educationLevel: jobForm.educationLevel,
                experienceLevel: jobForm.experienceLevel,
                contractType: jobForm.contractType,
                region: jobForm.region,
                category: jobForm.category,
                industry: jobForm.industry,
                languages: ['English'],
                skills: skillsList.length > 0 ? skillsList : ['Communication', 'Teamwork'],
                salaryRange: jobForm.salaryRange.trim() || undefined,
              });
              onClose();
            }}
            className="p-6 overflow-y-auto space-y-4 text-[13px]"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Job Title *</label>
                <input required type="text" value={jobForm.title} onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })} placeholder="Marketing Coordinator - Accra" className="w-full h-[38px] rounded border border-slate-300 px-3" />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Company Name *</label>
                <input required type="text" value={jobForm.companyName} onChange={(e) => setJobForm({ ...jobForm, companyName: e.target.value })} placeholder="Accra Logistics Ltd" className="w-full h-[38px] rounded border border-slate-300 px-3" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Category</label>
                <select value={jobForm.category} onChange={(e) => setJobForm({ ...jobForm, category: e.target.value })} className="w-full h-[38px] rounded border border-slate-300 px-2.5 bg-white">
                  {JOB_CATEGORIES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Region</label>
                <select value={jobForm.region} onChange={(e) => setJobForm({ ...jobForm, region: e.target.value })} className="w-full h-[38px] rounded border border-slate-300 px-2.5 bg-white">
                  {REGIONS.map((r) => <option key={r}>{r}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Education</label>
                <select value={jobForm.educationLevel} onChange={(e) => setJobForm({ ...jobForm, educationLevel: e.target.value })} className="w-full h-[38px] rounded border border-slate-300 px-2 bg-white">
                  {EDUCATION_LEVELS.map((e) => <option key={e}>{e}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Experience</label>
                <select value={jobForm.experienceLevel} onChange={(e) => setJobForm({ ...jobForm, experienceLevel: e.target.value })} className="w-full h-[38px] rounded border border-slate-300 px-2 bg-white">
                  {EXPERIENCE_LEVELS.map((e) => <option key={e}>{e}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Contract</label>
                <select value={jobForm.contractType} onChange={(e) => setJobForm({ ...jobForm, contractType: e.target.value })} className="w-full h-[38px] rounded border border-slate-300 px-2 bg-white">
                  {CONTRACT_TYPES.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-slate-700 mb-1">Job Description *</label>
              <textarea required rows={3} value={jobForm.summary} onChange={(e) => setJobForm({ ...jobForm, summary: e.target.value })} placeholder="Describe the role, core responsibilities, and ideal candidate..." className="w-full rounded border border-slate-300 px-3 py-2" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Key Skills (comma separated)</label>
                <input type="text" value={jobForm.skills} onChange={(e) => setJobForm({ ...jobForm, skills: e.target.value })} placeholder="CRM, Reporting, Sales" className="w-full h-[38px] rounded border border-slate-300 px-3" />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Salary Range (optional)</label>
                <input type="text" value={jobForm.salaryRange} onChange={(e) => setJobForm({ ...jobForm, salaryRange: e.target.value })} placeholder="GH₵ 4,000 – 6,000 / month" className="w-full h-[38px] rounded border border-slate-300 px-3" />
              </div>
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13.5px] font-semibold cursor-pointer">
              Publish Job Vacancy Live
            </button>
          </form>
        </div>
      </Backdrop>
    );
  }

  // CV Profile Detail Modal (Employers & Admins, or Candidate viewing their own profile)
  if (modal.type === 'cv-detail') {
    const profile = profiles.find((p) => p.id === modal.profileId);
    if (!profile) return null;
    const isOwner = Boolean(user?.role === 'candidate' && profile.ownerId === user.id);
    const canView = user?.role === 'employer' || user?.role === 'admin' || isOwner;
    const isEmployer = user?.role === 'employer';
    const isShortlisted = shortlistedIds.includes(profile.id);

    if (!canView) {
      return (
        <Backdrop>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[440px] overflow-hidden animate-modal-in">
            <div className="bg-[#1e2028] text-white px-6 py-4 flex items-center justify-between">
              <h2 className="font-display text-[19px] font-bold">Employer Access Required</h2>
              <button type="button" onClick={onClose} className="p-1 hover:bg-white/15 rounded cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4 text-[13.5px] text-[#4b5162]">
              <p>
                Only registered <strong>Employer</strong> accounts can view full Candidate Profiles and request contact details.
              </p>
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </Backdrop>
      );
    }

    return (
      <Backdrop>
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[580px] max-h-[90vh] flex flex-col overflow-hidden animate-modal-in">
          <div className="bg-[#1e2028] text-white px-6 py-4 flex items-center justify-between">
            <h2 className="font-display text-[20px] font-bold">Candidate Profile {profile.code}</h2>
            <button type="button" onClick={onClose} className="p-1 hover:bg-white/15 rounded cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 overflow-y-auto space-y-5 text-[13px]">
            <div className="flex items-start gap-4">
              <CandidateAvatar size="lg" />
              <div>
                <p className="font-display text-[20px] font-bold text-[#1e2028]">
                  Profile {profile.code}
                </p>
                <p className="text-slate-600">{profile.region} · {profile.availability}</p>
                <p className="text-[#8e63f6] font-semibold mt-1">{profile.preferredCategory}</p>
              </div>
            </div>

            <p className="text-slate-700 leading-relaxed bg-slate-50 border border-slate-200 rounded-[6px] p-3.5">
              {profile.summaryNote}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[12.5px]">
              <div>
                <span className="text-slate-500">Work experience</span>
                <p className="font-semibold text-slate-800">{profile.experience}</p>
              </div>
              <div>
                <span className="text-slate-500">Education level</span>
                <p className="font-semibold text-slate-800">{profile.educationLevel}</p>
              </div>
            </div>

            <div>
              <h3 className="font-display text-[15px] font-bold text-[#8e63f6] mb-2">Education History</h3>
              <div className="space-y-2">
                {profile.education.map((edu, i) => (
                  <div key={i} className="border-b border-slate-100 pb-2 last:border-0">
                    <p className="font-semibold text-slate-800">{edu.degree}</p>
                    <p className="text-slate-600">{edu.school}</p>
                    <p className="text-slate-500 tabular-nums text-[12px]">{edu.period}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-display text-[15px] font-bold text-[#8e63f6] mb-1.5">Industries &amp; Languages</h3>
              <p className="text-slate-700">{profile.industries.join(' · ')}</p>
              <p className="text-slate-700 mt-1"><strong>Languages:</strong> {profile.languages.join(' · ')}</p>
            </div>

            <div>
              <h3 className="font-display text-[15px] font-bold text-[#8e63f6] mb-1.5">Key Skills</h3>
              <p className="text-slate-700">{profile.skillsList.join(' · ')}</p>
            </div>

            {isEmployer && (
              <div className="space-y-3 pt-3 border-t border-slate-200">
                <div>
                  <label className="block text-[12px] font-semibold text-slate-700 mb-1">
                    Note for Admin (optional)
                  </label>
                  <input
                    type="text"
                    value={contactRequestNote}
                    onChange={(e) => setContactRequestNote(e.target.value)}
                    placeholder="e.g. Hiring for Senior Accountant in Accra"
                    className="w-full h-[38px] rounded-xl border border-slate-200 px-3 text-[13px] focus:outline-none focus:border-[#8e63f6]"
                  />
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    disabled={requestSubmitting}
                    onClick={async () => {
                      setRequestSubmitting(true);
                      const ok = await onRequestContact(profile.id, contactRequestNote.trim() || undefined);
                      setRequestSubmitting(false);
                      if (ok) onClose();
                    }}
                    className="flex-1 py-2.5 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] disabled:opacity-60 text-white text-[13px] font-semibold cursor-pointer"
                  >
                    {requestSubmitting ? 'Sending Request...' : 'Request Contact Details'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleShortlist(profile.id)}
                    className={`px-5 py-2.5 rounded-xl border text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                      isShortlisted ? 'bg-[#f3efff] text-[#8e63f6] border-[#8e63f6]' : 'border-slate-300 text-slate-700 hover:border-[#8e63f6]'
                    }`}
                  >
                    <Bookmark className="w-4 h-4" fill={isShortlisted ? 'currentColor' : 'none'} />
                    {isShortlisted ? 'Shortlisted' : 'Shortlist'}
                  </button>
                </div>
              </div>
            )}

            {!isEmployer && (
              <div className="pt-3 border-t border-slate-200 flex items-center justify-between gap-3">
                <p className="text-[12px] text-[#6e7483]">
                  {user?.role === 'admin'
                    ? 'Admin preview — Employer contact requests appear in your Admin Dashboard.'
                    : 'This is how your anonymized profile appears to registered Employers.'}
                </p>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-5 py-2 rounded-xl bg-[#1e2028] text-white text-[12.5px] font-semibold cursor-pointer shrink-0"
                >
                  Done
                </button>
              </div>
            )}
          </div>
        </div>
      </Backdrop>
    );
  }

  // 7. Contact / Agency / Training / Advisor Modal
  if (modal.type === 'contact') {
    const titles: Record<typeof modal.topic, string> = {
      general: 'Contact Our Team',
      agency: 'Agency & Staffing Partnership',
      training: 'Submit a Training Request',
      advisor: 'Consult an Advisor',
    };

    return (
      <Backdrop>
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[480px] overflow-hidden animate-modal-in">
          <div className="bg-[#1e2028] text-white px-6 py-4 flex items-center justify-between">
            <h2 className="font-display text-[20px] font-bold">{titles[modal.topic]}</h2>
            <button type="button" onClick={onClose} className="p-1 hover:bg-white/15 rounded cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!contactForm.name.trim() || !contactForm.email.includes('@')) return;
              onNotify(`Request received (${titles[modal.topic]}). An advisor will follow up shortly.`);
              onClose();
            }}
            className="p-6 space-y-3.5 text-[13px]"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Full Name *</label>
                <input required type="text" value={contactForm.name} onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })} className="w-full h-[38px] rounded border border-slate-300 px-3" />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Company</label>
                <input type="text" value={contactForm.company} onChange={(e) => setContactForm({ ...contactForm, company: e.target.value })} className="w-full h-[38px] rounded border border-slate-300 px-3" />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Email *</label>
                <input required type="email" value={contactForm.email} onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })} className="w-full h-[38px] rounded border border-slate-300 px-3" />
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-slate-700 mb-1">Phone</label>
                <input type="tel" value={contactForm.phone} onChange={(e) => setContactForm({ ...contactForm, phone: e.target.value })} placeholder="+233 ..." className="w-full h-[38px] rounded border border-slate-300 px-3" />
              </div>
            </div>
            <div>
              <label className="block text-[12px] font-semibold text-slate-700 mb-1">How can we help?</label>
              <textarea required rows={3} value={contactForm.message} onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })} placeholder="Share your hiring timeline, team size, or training objectives..." className="w-full rounded border border-slate-300 px-3 py-2" />
            </div>
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13.5px] font-semibold cursor-pointer">
              Send Request
            </button>
          </form>
        </div>
      </Backdrop>
    );
  }

  // 8. How It Works / Training Modules Info Modal
  const infoContent: Record<typeof modal.topic, { title: string; points: string[] }> = {
    basic: {
      title: 'How Basic Job Ads Work',
      points: [
        'Post up to 3 Basic Job ads every month at zero cost.',
        'Display your company logo alongside every vacancy listing.',
        'Receive instant email notifications whenever candidates apply.',
        'Active across GhanaJob.com desktop, mobile web, and Android app.',
      ],
    },
    premium: {
      title: 'How Premium Job Ads Work',
      points: [
        'Pinned above free Basic listings to double qualified applications.',
        'Automatically emailed to matching candidates in our CV Library.',
        'Unlock relevance matching filters, anonymous posting, and Excel exports.',
        'Dedicated advisory support during your full campaign duration.',
      ],
    },
    unlimited: {
      title: 'How Unlimited Job Ads Work',
      points: [
        'Publish an unlimited number of Premium vacancies throughout your plan.',
        'Save up to 25% when selecting 3, 6, or 12 month employer subscriptions.',
        'Ideal for multi-department enterprises, growing startups, and staffing firms.',
      ],
    },
    'cv-pack': {
      title: 'How CV Database Packs Work',
      points: [
        'Search anonymized profiles by skills, education, region, and experience.',
        'Purchase 20, 50, or 100 unlock credits valid for immediate outreach.',
        'Export shortlisted candidate details directly for interview scheduling.',
      ],
    },
    training: {
      title: 'Corporate Training Modules',
      points: [
        'Sales Excellence, Key Account Negotiation & CRM Mastery',
        'Leadership, People Management & Conflict Resolution',
        'IFRS Financial Reporting, Audit Readiness & Excel Analytics',
        'Digital Marketing, Customer Experience & Contact Center Operations',
      ],
    },
  };

  const info = infoContent[modal.topic];
  return (
    <Backdrop>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-[460px] overflow-hidden animate-modal-in">
        <div className="bg-[#8e63f6] text-white px-6 py-4 flex items-center justify-between">
          <h2 className="font-display text-[19px] font-bold">{info.title}</h2>
          <button type="button" onClick={onClose} className="p-1 hover:bg-white/15 rounded cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-6 space-y-4">
          <ul className="space-y-2.5 text-[13.5px] text-slate-700">
            {info.points.map((pt) => (
              <li key={pt} className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 rounded-xl bg-[#8e63f6] hover:bg-[#7546e8] text-white text-[13px] font-semibold cursor-pointer"
          >
            Got it
          </button>
        </div>
      </div>
    </Backdrop>
  );
};
