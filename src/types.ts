export type UserRole = 'candidate' | 'employer' | 'admin';
export type JobStatus = 'active' | 'paused' | 'pending' | 'closed';
export type ApplicationStatus = 'Submitted' | 'Under Review' | 'Shortlisted' | 'Interview' | 'Rejected';

export type PageRoute =
  | 'home'
  | 'jobs'
  | 'job-detail'
  | 'employers'
  | 'cvs'
  | 'about'
  | 'faq'
  | 'contact'
  | 'sitemap'
  | 'auth'
  | 'candidate-dashboard'
  | 'employer-dashboard'
  | 'admin-dashboard';

export interface Company {
  id: string;
  name: string;
  shortTag: string;
  industry: string;
  region: string;
  size: string;
  website: string;
  founded: string;
  description: string;
  featured?: boolean;
  openJobsCount: number;
  logoKey: string;
  verified?: boolean;
}

export interface Job {
  id: string;
  title: string;
  companyId: string;
  companyName: string;
  logoKey: string;
  date: string;
  summary: string;
  fullDescription: string[];
  responsibilities: string[];
  requirements: string[];
  educationLevel: string;
  experienceLevel: string;
  contractType: string;
  region: string;
  category: string;
  industry: string;
  languages: string[];
  skills: string[];
  salaryRange?: string;
  quickGroup?: 'Management' | 'IT' | 'Sales';
  isFeatured?: boolean;
  ownerId?: string;
  status?: JobStatus;
}

export interface EducationEntry {
  degree: string;
  school: string;
  period: string;
}

export interface CandidateProfile {
  id: string;
  code: string;
  experience: string;
  industries: string[];
  educationLevel: string;
  education: EducationEntry[];
  languages: string[];
  skillsSummary: string;
  skillsList: string[];
  region: string;
  preferredCategory: string;
  availability: string;
  summaryNote: string;
  ownerId?: string;
  ownerName?: string;
}

export interface UserAccount {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  companyName?: string;
  companyIndustry?: string;
  companyWebsite?: string;
  companyDescription?: string;
  phone?: string;
  location?: string;
  status: 'active' | 'suspended';
  createdAt: string;
}

export interface JobApplication {
  id: string;
  jobId: string;
  jobTitle: string;
  companyName: string;
  applicantId?: string;
  applicantName: string;
  applicantEmail: string;
  phone?: string;
  cvFileName?: string;
  coverNote?: string;
  status: ApplicationStatus;
  createdAt: string;
}

export type ContactRequestStatus = 'Pending' | 'Approved' | 'Contacted' | 'Declined';

export interface ContactRequest {
  id: string;
  profileId: string;
  profileCode: string;
  profileCategory: string;
  employerId: string;
  employerName: string;
  employerEmail: string;
  companyName?: string;
  message?: string;
  status: ContactRequestStatus;
  createdAt: string;
}

export type ContactMessageStatus = 'New' | 'Read' | 'Replied' | 'Archived';

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: ContactMessageStatus;
  createdAt: string;
}

export interface PlatformSettings {
  requireJobApproval: boolean;
  allowPublicSignup: boolean;
  announcement: string;
}

export interface AuthRedirectContext {
  mode?: 'login' | 'register';
  role?: UserRole;
  message?: string;
  pendingAction?: 'post-job' | 'post-cv';
}

export interface JobAlert {
  id: string;
  keywords: string;
  category: string;
  region: string;
  frequency: 'Daily' | 'Weekly';
  email: string;
  createdAt: string;
}

export type ActiveModal =
  | null
  | { type: 'alert'; prefillKeyword?: string }
  | { type: 'post-cv'; editingProfileId?: string }
  | { type: 'post-job' }
  | { type: 'cv-detail'; profileId: string }
  | { type: 'contact'; topic: 'general' | 'agency' | 'training' | 'advisor' }
  | { type: 'how-it-works'; topic: 'basic' | 'premium' | 'unlimited' | 'cv-pack' | 'training' };

export interface JobFilters {
  query: string;
  category: string[];
  industry: string[];
  education: string[];
  experience: string[];
  contractType: string[];
  region: string[];
  language: string[];
  companyId?: string;
  quickGroup?: 'all' | 'Management' | 'IT' | 'Sales';
}
