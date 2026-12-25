import 'dotenv/config';
import express, { type NextFunction, type Request, type Response } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import type {
  ApplicationStatus,
  CandidateProfile,
  ContactMessage,
  ContactMessageStatus,
  ContactRequest,
  ContactRequestStatus,
  Job,
  JobApplication,
  JobStatus,
  PlatformSettings,
  UserRole,
} from './src/types.ts';
import { INITIAL_JOBS, INITIAL_PROFILES } from './src/data/mockData.ts';
import {
  extractClerkDisplayName,
  extractClerkPrimaryEmail,
  extractClerkTrustedRole,
  getClerkClient,
  getClerkPublishableKey,
  isClerkConfigured,
  isValidEmail,
  sanitizeSafeUrl,
  sanitizeString,
  sanitizeStringArray,
  toPublicUser,
  verifyClerkBearerToken,
  type DbUserDoc,
} from './server/auth.ts';
import {
  DEFAULT_SETTINGS,
  getCollections,
  getDb,
  getDbError,
  isDbConfigured,
  isDbConnected,
  stripMongoId,
} from './server/db.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VALID_ROLES = new Set<UserRole>(['candidate', 'employer', 'admin']);
const VALID_JOB_STATUS = new Set<JobStatus>(['active', 'paused', 'pending', 'closed']);
const VALID_APP_STATUS = new Set<ApplicationStatus>([
  'Submitted',
  'Under Review',
  'Shortlisted',
  'Interview',
  'Rejected',
]);
const VALID_CONTACT_STATUS = new Set<ContactRequestStatus>([
  'Pending',
  'Approved',
  'Contacted',
  'Declined',
]);
const VALID_CONTACT_MESSAGE_STATUS = new Set<ContactMessageStatus>([
  'New',
  'Read',
  'Replied',
  'Archived',
]);
const ALLOWED_CONTACT_SUBJECTS = new Set<string>([
  'General Inquiry',
  'Employer Job Ad Packages',
  'CV Database Access',
  'Agency / Staffing Partnership',
  'Employee Training Program',
]);

// Lightweight per-IP rate limit for public contact form submissions (10 per 10 minutes)
const contactRateBuckets = new Map<string, { count: number; resetAt: number }>();
const CONTACT_RATE_LIMIT = 10;
const CONTACT_RATE_WINDOW_MS = 10 * 60 * 1000;

function isContactRateLimited(ipKey: string): boolean {
  const now = Date.now();
  const bucket = contactRateBuckets.get(ipKey);
  if (!bucket || now >= bucket.resetAt) {
    contactRateBuckets.set(ipKey, { count: 1, resetAt: now + CONTACT_RATE_WINDOW_MS });
    return false;
  }
  if (bucket.count >= CONTACT_RATE_LIMIT) return true;
  bucket.count += 1;
  return false;
}

interface AuthenticatedRequest extends Request {
  authUser?: DbUserDoc;
  clerkUserId?: string;
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  const token = header.slice(7).trim();
  return token || null;
}

async function resolveClerkSubject(req: Request): Promise<string | null> {
  const token = extractBearerToken(req);
  if (!token) return null;
  const verified = await verifyClerkBearerToken(token);
  return verified?.sub || null;
}

async function findOrLinkMongoUser(
  db: NonNullable<Awaited<ReturnType<typeof getDb>>>,
  clerkUserId: string,
): Promise<DbUserDoc | null> {
  const { users } = getCollections(db);
  const direct = await users.findOne({ $or: [{ clerkUserId }, { id: clerkUserId }] });
  if (direct) {
    if (!direct.clerkUserId) {
      await users.updateOne({ id: direct.id }, { $set: { clerkUserId } });
      return { ...direct, clerkUserId };
    }
    return direct;
  }

  const clerkClient = getClerkClient();
  if (!clerkClient) return null;

  try {
    const clerkUser = await clerkClient.users.getUser(clerkUserId);
    const { email, verified } = extractClerkPrimaryEmail(clerkUser);
    const trustedRole = extractClerkTrustedRole(clerkUser);

    // Link existing MongoDB user (e.g., manually created Admin) only when email is verified by Clerk.
    if (email && verified) {
      const byEmail = await users.findOne({ email });
      if (byEmail) {
        const nextSet: Partial<DbUserDoc> = { clerkUserId };
        if (trustedRole === 'admin' && byEmail.role !== 'admin') {
          nextSet.role = 'admin';
        }
        await users.updateOne({ id: byEmail.id }, { $set: nextSet });
        return { ...byEmail, ...nextSet };
      }
    }

    // Auto-provision when an Admin role was explicitly granted in Clerk publicMetadata.
    if (trustedRole === 'admin' && email) {
      const doc: DbUserDoc = {
        id: clerkUserId,
        clerkUserId,
        name: extractClerkDisplayName(clerkUser),
        email,
        role: 'admin',
        status: 'active',
        createdAt: new Date().toISOString(),
        savedJobIds: [],
        appliedJobIds: [],
        shortlistedIds: [],
      };
      await users.insertOne(doc);
      return doc;
    }
  } catch {
    return null;
  }

  return null;
}

async function resolveAuthUser(req: Request): Promise<DbUserDoc | null> {
  const clerkUserId = await resolveClerkSubject(req);
  if (!clerkUserId) return null;
  const db = await getDb();
  if (!db) return null;
  const user = await findOrLinkMongoUser(db, clerkUserId);
  if (!user || user.status === 'suspended') return null;
  return user;
}

async function requireClerkSession(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!isClerkConfigured()) {
    res.status(503).json({
      error: 'Clerk authentication is not configured yet. Add CLERK_SECRET_KEY in your environment settings.',
    });
    return;
  }
  const db = await getDb();
  if (!db) {
    res.status(503).json({
      error: isDbConfigured()
        ? 'Could not reach MongoDB right now. Please verify your MONGODB_URI connection string.'
        : 'MongoDB is not configured yet. Add MONGODB_URI in your environment settings.',
    });
    return;
  }
  const clerkUserId = await resolveClerkSubject(req);
  if (!clerkUserId) {
    res.status(401).json({ error: 'Please sign in to continue.' });
    return;
  }
  req.clerkUserId = clerkUserId;
  next();
}

async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  if (!isClerkConfigured()) {
    res.status(503).json({
      error: 'Clerk authentication is not configured yet. Add CLERK_SECRET_KEY in your environment settings.',
    });
    return;
  }
  const db = await getDb();
  if (!db) {
    res.status(503).json({
      error: isDbConfigured()
        ? 'Could not reach MongoDB right now. Please verify your MONGODB_URI connection string.'
        : 'MongoDB is not configured yet. Add MONGODB_URI in your environment settings.',
    });
    return;
  }
  const clerkUserId = await resolveClerkSubject(req);
  if (!clerkUserId) {
    res.status(401).json({ error: 'Please sign in to continue.' });
    return;
  }
  const user = await findOrLinkMongoUser(db, clerkUserId);
  if (!user) {
    res.status(403).json({ error: 'Please finish setting up your account role first.' });
    return;
  }
  if (user.status === 'suspended') {
    res.status(403).json({ error: 'This account has been suspended by an administrator.' });
    return;
  }
  req.clerkUserId = clerkUserId;
  req.authUser = user;
  next();
}

function requireRoles(...roles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.authUser || !roles.includes(req.authUser.role)) {
      res.status(403).json({ error: 'You do not have permission for this action.' });
      return;
    }
    next();
  };
}

function formatTodayDate(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  return `${dd}.${mm}.${now.getFullYear()}`;
}

async function readSettings(db: NonNullable<Awaited<ReturnType<typeof getDb>>>): Promise<PlatformSettings> {
  const { settings } = getCollections(db);
  const doc = await settings.findOne({ _id: 'platform' });
  if (!doc) return DEFAULT_SETTINGS;
  return {
    requireJobApproval: Boolean(doc.requireJobApproval),
    allowPublicSignup: doc.allowPublicSignup !== false,
    announcement: typeof doc.announcement === 'string' ? doc.announcement : '',
  };
}

function canSeeJob(job: Job, user: DbUserDoc | null): boolean {
  if (!job.status || job.status === 'active') return true;
  if (!user) return false;
  if (user.role === 'admin') return true;
  return Boolean(job.ownerId && job.ownerId === user.id);
}

async function loadScopedApplications(
  db: NonNullable<Awaited<ReturnType<typeof getDb>>>,
  user: DbUserDoc,
): Promise<JobApplication[]> {
  const { applications, jobs } = getCollections(db);
  if (user.role === 'admin') {
    const docs = await applications.find({}).sort({ createdAt: -1 }).toArray();
    return docs.map(stripMongoId);
  }
  if (user.role === 'employer') {
    const ownedJobs = await jobs.find({ ownerId: user.id }, { projection: { id: 1 } }).toArray();
    const ownedIds = ownedJobs.map((j) => j.id);
    if (ownedIds.length === 0) return [];
    const docs = await applications
      .find({ jobId: { $in: ownedIds } })
      .sort({ createdAt: -1 })
      .toArray();
    return docs.map(stripMongoId);
  }
  const docs = await applications
    .find({ $or: [{ applicantId: user.id }, { applicantEmail: user.email }] })
    .sort({ createdAt: -1 })
    .toArray();
  return docs.map(stripMongoId);
}

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  app.use(express.json({ limit: '1mb' }));

  // Health & DB readiness
  app.get('/api/health', async (_req, res) => {
    await getDb();
    res.json({
      ok: true,
      dbConfigured: isDbConfigured(),
      dbConnected: isDbConnected(),
      clerkConfigured: isClerkConfigured(),
      clerkPublishableKeyConfigured: Boolean(getClerkPublishableKey()),
      error: isDbConnected() ? undefined : getDbError() || undefined,
    });
  });

  // Initial public bootstrap data (Candidate profiles are restricted to Employers/Admins)
  app.get('/api/bootstrap', async (req, res) => {
    const clerkPublishableKey = getClerkPublishableKey();
    const db = await getDb();
    if (!db) {
      res.json({
        dbConfigured: isDbConfigured(),
        dbConnected: false,
        clerkConfigured: isClerkConfigured(),
        clerkPublishableKey: clerkPublishableKey || undefined,
        dbError: isDbConfigured() ? getDbError() : undefined,
        jobs: INITIAL_JOBS,
        profiles: [],
        profilesCount: INITIAL_PROFILES.length,
        settings: DEFAULT_SETTINGS,
      });
      return;
    }

    const viewer = await resolveAuthUser(req);
    const { jobs, profiles } = getCollections(db);
    const [allJobs, profileCount, settings] = await Promise.all([
      jobs.find({}).sort({ _id: -1 }).toArray(),
      profiles.estimatedDocumentCount(),
      readSettings(db),
    ]);

    let visibleProfiles: CandidateProfile[] = [];
    if (viewer?.role === 'employer' || viewer?.role === 'admin') {
      const docs = await profiles.find({}).sort({ _id: -1 }).toArray();
      visibleProfiles = docs.map(stripMongoId);
    } else if (viewer?.role === 'candidate') {
      const docs = await profiles.find({ ownerId: viewer.id }).sort({ _id: -1 }).toArray();
      visibleProfiles = docs.map(stripMongoId);
    }

    res.json({
      dbConfigured: true,
      dbConnected: true,
      clerkConfigured: isClerkConfigured(),
      clerkPublishableKey: clerkPublishableKey || undefined,
      jobs: allJobs.filter((j) => canSeeJob(j, viewer)).map(stripMongoId),
      profiles: visibleProfiles,
      profilesCount: profileCount,
      settings,
    });
  });

  // Auth: Clerk Session Hydration & Onboarding Check
  app.get('/api/auth/me', requireClerkSession, async (req: AuthenticatedRequest, res) => {
    const db = (await getDb())!;
    const clerkUserId = req.clerkUserId!;
    const existing = await findOrLinkMongoUser(db, clerkUserId);

    if (!existing) {
      const clerkClient = getClerkClient();
      let suggestedName = '';
      let suggestedEmail = '';
      if (clerkClient) {
        try {
          const clerkUser = await clerkClient.users.getUser(clerkUserId);
          suggestedName = extractClerkDisplayName(clerkUser);
          suggestedEmail = extractClerkPrimaryEmail(clerkUser).email;
        } catch {
          // ignore lookup failure
        }
      }
      res.json({
        needsOnboarding: true,
        clerkProfile: { name: suggestedName, email: suggestedEmail },
      });
      return;
    }

    if (existing.status === 'suspended') {
      res.status(403).json({ error: 'This account has been suspended by an administrator.' });
      return;
    }

    const { alerts } = getCollections(db);
    const [userAlerts, scopedApps] = await Promise.all([
      alerts.find({ userId: existing.id }).sort({ createdAt: -1 }).toArray(),
      loadScopedApplications(db, existing),
    ]);

    res.json({
      needsOnboarding: false,
      user: toPublicUser(existing),
      savedJobIds: Array.isArray(existing.savedJobIds) ? existing.savedJobIds : [],
      appliedJobIds: Array.isArray(existing.appliedJobIds) ? existing.appliedJobIds : [],
      shortlistedIds: Array.isArray(existing.shortlistedIds) ? existing.shortlistedIds : [],
      alerts: userAlerts.map(stripMongoId),
      applications: scopedApps,
    });
  });

  // Auth: Complete One-Time Role Onboarding for a Clerk User (Candidate or Employer only)
  app.post('/api/auth/onboard', requireClerkSession, async (req: AuthenticatedRequest, res) => {
    const db = (await getDb())!;
    const clerkUserId = req.clerkUserId!;
    const existing = await findOrLinkMongoUser(db, clerkUserId);
    if (existing) {
      if (existing.status === 'suspended') {
        res.status(403).json({ error: 'This account has been suspended by an administrator.' });
        return;
      }
      const { alerts } = getCollections(db);
      const [userAlerts, scopedApps] = await Promise.all([
        alerts.find({ userId: existing.id }).sort({ createdAt: -1 }).toArray(),
        loadScopedApplications(db, existing),
      ]);
      res.json({
        user: toPublicUser(existing),
        savedJobIds: Array.isArray(existing.savedJobIds) ? existing.savedJobIds : [],
        appliedJobIds: Array.isArray(existing.appliedJobIds) ? existing.appliedJobIds : [],
        shortlistedIds: Array.isArray(existing.shortlistedIds) ? existing.shortlistedIds : [],
        alerts: userAlerts.map(stripMongoId),
        applications: scopedApps,
      });
      return;
    }

    const rawRole = req.body?.role;
    if (rawRole === 'admin') {
      res.status(403).json({ error: 'Admin accounts cannot be created through public sign-up.' });
      return;
    }
    const role: 'candidate' | 'employer' = rawRole === 'employer' ? 'employer' : 'candidate';
    const companyName = sanitizeString(req.body?.companyName, 140);

    const settings = await readSettings(db);
    if (!settings.allowPublicSignup) {
      res.status(403).json({ error: 'New public sign-ups are currently paused by an administrator.' });
      return;
    }

    if (role === 'employer' && !companyName) {
      res.status(400).json({ error: 'Please enter your company or organization name.' });
      return;
    }

    const clerkClient = getClerkClient();
    if (!clerkClient) {
      res.status(503).json({ error: 'Clerk authentication is not configured yet.' });
      return;
    }

    const clerkUser = await clerkClient.users.getUser(clerkUserId);
    const { email } = extractClerkPrimaryEmail(clerkUser);
    if (!email || !isValidEmail(email)) {
      res.status(400).json({ error: 'Your Clerk account must have a valid email address.' });
      return;
    }

    const name = sanitizeString(req.body?.name, 120) || extractClerkDisplayName(clerkUser);
    const trustedRole = extractClerkTrustedRole(clerkUser);
    const finalRole: UserRole = trustedRole === 'admin' ? 'admin' : role;

    const doc: DbUserDoc = {
      id: clerkUserId,
      clerkUserId,
      name,
      email,
      role: finalRole,
      companyName: finalRole === 'employer' ? companyName : undefined,
      status: 'active',
      createdAt: new Date().toISOString(),
      savedJobIds: [],
      appliedJobIds: [],
      shortlistedIds: [],
    };

    const { users } = getCollections(db);
    try {
      await users.insertOne(doc);
    } catch {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    // Best-effort sync of role into Clerk publicMetadata
    try {
      await clerkClient.users.updateUserMetadata(clerkUserId, {
        publicMetadata: { role: finalRole },
      });
    } catch {
      // ignore metadata sync error
    }

    res.status(201).json({
      user: toPublicUser(doc),
      savedJobIds: [],
      appliedJobIds: [],
      shortlistedIds: [],
      alerts: [],
      applications: [],
    });
  });

  // Auth: Update Own Profile (role/status cannot be self-modified)
  app.patch('/api/auth/me', requireAuth, async (req: AuthenticatedRequest, res) => {
    const db = (await getDb())!;
    const user = req.authUser!;
    const update: Partial<DbUserDoc> = {};

    if (typeof req.body?.name === 'string') {
      const name = sanitizeString(req.body.name, 120);
      if (name) update.name = name;
    }
    if (typeof req.body?.phone === 'string') {
      update.phone = sanitizeString(req.body.phone, 40) || undefined;
    }
    if (typeof req.body?.location === 'string') {
      update.location = sanitizeString(req.body.location, 100) || undefined;
    }
    if (typeof req.body?.companyName === 'string') {
      update.companyName = sanitizeString(req.body.companyName, 140) || undefined;
    }
    if (typeof req.body?.companyIndustry === 'string') {
      update.companyIndustry = sanitizeString(req.body.companyIndustry, 120) || undefined;
    }
    if (typeof req.body?.companyWebsite === 'string') {
      update.companyWebsite = sanitizeSafeUrl(req.body.companyWebsite);
    }
    if (typeof req.body?.companyDescription === 'string') {
      update.companyDescription = sanitizeString(req.body.companyDescription, 1000) || undefined;
    }

    const { users } = getCollections(db);
    await users.updateOne({ id: user.id }, { $set: update });
    const fresh = await users.findOne({ id: user.id });
    res.json({ user: fresh ? toPublicUser(fresh) : toPublicUser(user) });
  });

  // Jobs
  app.get('/api/jobs', async (req, res) => {
    const db = await getDb();
    if (!db) {
      res.json({ jobs: INITIAL_JOBS });
      return;
    }
    const viewer = await resolveAuthUser(req);
    const { jobs } = getCollections(db);
    const docs = await jobs.find({}).sort({ _id: -1 }).toArray();
    res.json({ jobs: docs.filter((j) => canSeeJob(j, viewer)).map(stripMongoId) });
  });

  app.post('/api/jobs', requireAuth, requireRoles('employer', 'admin'), async (req: AuthenticatedRequest, res) => {
    const db = (await getDb())!;
    const user = req.authUser!;
    const title = sanitizeString(req.body?.title, 180);
    const companyName = sanitizeString(req.body?.companyName || user.companyName, 140).toUpperCase();
    const summary = sanitizeString(req.body?.summary, 1500);

    if (!title || !companyName || !summary) {
      res.status(400).json({ error: 'Job title, company name, and description are required.' });
      return;
    }

    const settings = await readSettings(db);
    const needsApproval = settings.requireJobApproval && user.role !== 'admin';

    const job: Job = {
      id: `job-${crypto.randomUUID()}`,
      title,
      companyId: sanitizeString(req.body?.companyId, 80) || `emp-${user.id.slice(0, 12)}`,
      companyName,
      logoKey: sanitizeString(req.body?.logoKey, 40) || 'custom',
      date: formatTodayDate(),
      summary,
      fullDescription: sanitizeStringArray(req.body?.fullDescription, 10, 1500),
      responsibilities: sanitizeStringArray(req.body?.responsibilities, 15, 300),
      requirements: sanitizeStringArray(req.body?.requirements, 15, 300),
      educationLevel: sanitizeString(req.body?.educationLevel, 80) || 'Bachelor',
      experienceLevel: sanitizeString(req.body?.experienceLevel, 80) || '2 to 5 years',
      contractType: sanitizeString(req.body?.contractType, 80) || 'Permanent contract',
      region: sanitizeString(req.body?.region, 80) || 'Greater Accra',
      category: sanitizeString(req.body?.category, 100) || 'IT, new technologies',
      industry: sanitizeString(req.body?.industry, 100) || 'Services',
      languages: sanitizeStringArray(req.body?.languages, 8, 50),
      skills: sanitizeStringArray(req.body?.skills, 20, 60),
      salaryRange: sanitizeString(req.body?.salaryRange, 80) || undefined,
      isFeatured: user.role === 'admin' ? Boolean(req.body?.isFeatured) : false,
      ownerId: user.id,
      status: needsApproval ? 'pending' : 'active',
    };

    if (job.fullDescription.length === 0) job.fullDescription = [summary];
    if (job.languages.length === 0) job.languages = ['English'];
    if (job.skills.length === 0) job.skills = ['Communication', 'Teamwork'];

    const { jobs } = getCollections(db);
    await jobs.insertOne(job);
    res.status(201).json({ job: stripMongoId(job), needsApproval });
  });

  app.patch('/api/jobs/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
    const db = (await getDb())!;
    const user = req.authUser!;
    const jobId = sanitizeString(req.params.id, 120);
    const { jobs } = getCollections(db);
    const existing = await jobs.findOne({ id: jobId });
    if (!existing) {
      res.status(404).json({ error: 'Job listing not found.' });
      return;
    }

    const isOwner = Boolean(existing.ownerId && existing.ownerId === user.id);
    if (user.role !== 'admin' && !isOwner) {
      res.status(403).json({ error: 'You can only manage your own job listings.' });
      return;
    }

    const update: Partial<Job> = {};
    if (req.body?.status !== undefined) {
      const nextStatus = req.body.status as JobStatus;
      if (!VALID_JOB_STATUS.has(nextStatus)) {
        res.status(400).json({ error: 'Invalid job status.' });
        return;
      }
      if (user.role !== 'admin' && existing.status === 'pending' && nextStatus === 'active') {
        res.status(403).json({ error: 'Only an Admin can approve pending job listings.' });
        return;
      }
      update.status = nextStatus;
    }

    if (req.body?.isFeatured !== undefined) {
      if (user.role !== 'admin') {
        res.status(403).json({ error: 'Only an Admin can change featured placement.' });
        return;
      }
      update.isFeatured = Boolean(req.body.isFeatured);
    }

    await jobs.updateOne({ id: jobId }, { $set: update });
    const fresh = await jobs.findOne({ id: jobId });
    res.json({ job: fresh ? stripMongoId(fresh) : stripMongoId({ ...existing, ...update }) });
  });

  app.delete('/api/jobs/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
    const db = (await getDb())!;
    const user = req.authUser!;
    const jobId = sanitizeString(req.params.id, 120);
    const { jobs, users } = getCollections(db);
    const existing = await jobs.findOne({ id: jobId });
    if (!existing) {
      res.status(404).json({ error: 'Job listing not found.' });
      return;
    }

    const isOwner = Boolean(existing.ownerId && existing.ownerId === user.id);
    if (user.role !== 'admin' && !isOwner) {
      res.status(403).json({ error: 'You can only delete your own job listings.' });
      return;
    }

    await Promise.all([
      jobs.deleteOne({ id: jobId }),
      users.updateMany({}, { $pull: { savedJobIds: jobId } }),
    ]);
    res.json({ ok: true });
  });

  // Candidate Profiles (CV Library) — full browsing restricted to Employers and Admins
  app.get('/api/profiles', async (req, res) => {
    const db = await getDb();
    if (!db) {
      res.json({ profiles: [], profilesCount: INITIAL_PROFILES.length });
      return;
    }
    const viewer = await resolveAuthUser(req);
    const { profiles } = getCollections(db);
    const totalCount = await profiles.estimatedDocumentCount();
    if (!viewer) {
      res.json({ profiles: [], profilesCount: totalCount });
      return;
    }
    if (viewer.role === 'candidate') {
      const own = await profiles.find({ ownerId: viewer.id }).sort({ _id: -1 }).toArray();
      res.json({ profiles: own.map(stripMongoId), profilesCount: totalCount });
      return;
    }
    const docs = await profiles.find({}).sort({ _id: -1 }).toArray();
    res.json({ profiles: docs.map(stripMongoId), profilesCount: totalCount });
  });

  app.post('/api/profiles', requireAuth, requireRoles('candidate'), async (req: AuthenticatedRequest, res) => {
    const db = (await getDb())!;
    const user = req.authUser!;
    const educationRaw = Array.isArray(req.body?.education) ? req.body.education : [];
    const education = educationRaw
      .slice(0, 6)
      .map((item: unknown) => {
        const entry = typeof item === 'object' && item !== null ? (item as Record<string, unknown>) : {};
        return {
          degree: sanitizeString(entry.degree, 160),
          school: sanitizeString(entry.school, 160),
          period: sanitizeString(entry.period, 40) || '2020 - 2024',
        };
      })
      .filter((e: { degree: string; school: string }) => e.degree && e.school);

    if (education.length === 0) {
      res.status(400).json({ error: 'Please provide at least one degree and institution.' });
      return;
    }

    const { profiles } = getCollections(db);
    const count = await profiles.estimatedDocumentCount();
    const profile: CandidateProfile = {
      id: `cv-${crypto.randomUUID()}`,
      code: `N°00${305700 + count + 1}`,
      experience: sanitizeString(req.body?.experience, 80) || '2 to 5 years',
      industries: sanitizeStringArray(req.body?.industries, 5, 100),
      educationLevel: sanitizeString(req.body?.educationLevel, 80) || 'Bachelor',
      education,
      languages: sanitizeStringArray(req.body?.languages, 8, 60),
      skillsSummary: sanitizeString(req.body?.skillsSummary, 400) || 'Communication and teamwork.',
      skillsList: sanitizeStringArray(req.body?.skillsList, 20, 60),
      region: sanitizeString(req.body?.region, 80) || 'Greater Accra',
      preferredCategory: sanitizeString(req.body?.preferredCategory, 100) || 'IT, new technologies',
      availability: sanitizeString(req.body?.availability, 80) || 'Immediately available',
      summaryNote: sanitizeString(req.body?.summaryNote, 800) || 'Motivated candidate ready for new opportunities.',
      ownerId: user.id,
      ownerName: user.name,
    };

    if (profile.industries.length === 0) profile.industries = ['Services'];
    if (profile.languages.length === 0) profile.languages = ['English (fluent)'];
    if (profile.skillsList.length === 0) profile.skillsList = ['Communication', 'Teamwork'];

    await profiles.insertOne(profile);
    res.status(201).json({ profile: stripMongoId(profile) });
  });

  app.patch('/api/profiles/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
    const db = (await getDb())!;
    const user = req.authUser!;
    const profileId = sanitizeString(req.params.id, 120);
    const { profiles } = getCollections(db);
    const existing = await profiles.findOne({ id: profileId });
    if (!existing) {
      res.status(404).json({ error: 'CV profile not found.' });
      return;
    }

    const isOwner = Boolean(existing.ownerId && existing.ownerId === user.id);
    if (user.role !== 'admin' && !isOwner) {
      res.status(403).json({ error: 'You can only edit your own CV profile.' });
      return;
    }

    const update: Partial<CandidateProfile> = {};
    if (typeof req.body?.experience === 'string') update.experience = sanitizeString(req.body.experience, 80);
    if (typeof req.body?.educationLevel === 'string') update.educationLevel = sanitizeString(req.body.educationLevel, 80);
    if (typeof req.body?.region === 'string') update.region = sanitizeString(req.body.region, 80);
    if (typeof req.body?.preferredCategory === 'string') {
      update.preferredCategory = sanitizeString(req.body.preferredCategory, 100);
    }
    if (typeof req.body?.availability === 'string') update.availability = sanitizeString(req.body.availability, 80);
    if (typeof req.body?.skillsSummary === 'string') update.skillsSummary = sanitizeString(req.body.skillsSummary, 400);
    if (typeof req.body?.summaryNote === 'string') update.summaryNote = sanitizeString(req.body.summaryNote, 800);
    if (Array.isArray(req.body?.industries)) update.industries = sanitizeStringArray(req.body.industries, 5, 100);
    if (Array.isArray(req.body?.languages)) update.languages = sanitizeStringArray(req.body.languages, 8, 60);
    if (Array.isArray(req.body?.skillsList)) update.skillsList = sanitizeStringArray(req.body.skillsList, 20, 60);
    if (Array.isArray(req.body?.education)) {
      const education = req.body.education
        .slice(0, 6)
        .map((item: unknown) => {
          const entry = typeof item === 'object' && item !== null ? (item as Record<string, unknown>) : {};
          return {
            degree: sanitizeString(entry.degree, 160),
            school: sanitizeString(entry.school, 160),
            period: sanitizeString(entry.period, 40) || '2020 - 2024',
          };
        })
        .filter((e: { degree: string; school: string }) => e.degree && e.school);
      if (education.length > 0) update.education = education;
    }

    await profiles.updateOne({ id: profileId }, { $set: update });
    const fresh = await profiles.findOne({ id: profileId });
    res.json({ profile: fresh ? stripMongoId(fresh) : stripMongoId({ ...existing, ...update }) });
  });

  app.delete('/api/profiles/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
    const db = (await getDb())!;
    const user = req.authUser!;
    const profileId = sanitizeString(req.params.id, 120);
    const { profiles, users } = getCollections(db);
    const existing = await profiles.findOne({ id: profileId });
    if (!existing) {
      res.status(404).json({ error: 'CV profile not found.' });
      return;
    }

    const isOwner = Boolean(existing.ownerId && existing.ownerId === user.id);
    if (user.role !== 'admin' && !isOwner) {
      res.status(403).json({ error: 'You can only remove your own CV profile.' });
      return;
    }

    await Promise.all([
      profiles.deleteOne({ id: profileId }),
      users.updateMany({}, { $pull: { shortlistedIds: profileId } }),
    ]);
    res.json({ ok: true });
  });

  // Applications
  app.get('/api/applications', requireAuth, async (req: AuthenticatedRequest, res) => {
    const db = (await getDb())!;
    const scoped = await loadScopedApplications(db, req.authUser!);
    res.json({ applications: scoped });
  });

  app.post('/api/applications', async (req, res) => {
    const db = await getDb();
    if (!db) {
      res.status(503).json({ error: 'MongoDB is not connected yet. Add MONGODB_URI to submit applications.' });
      return;
    }

    const jobId = sanitizeString(req.body?.jobId, 120);
    const applicantName = sanitizeString(req.body?.applicantName, 120);
    const applicantEmail = sanitizeString(req.body?.applicantEmail, 200).toLowerCase();
    const phone = sanitizeString(req.body?.phone, 40) || undefined;
    const cvFileName = sanitizeString(req.body?.cvFileName, 180) || undefined;
    const coverNote = sanitizeString(req.body?.coverNote, 1500) || undefined;

    if (!jobId || !applicantName || !isValidEmail(applicantEmail)) {
      res.status(400).json({ error: 'Valid job, name, and email address are required.' });
      return;
    }

    const { jobs, applications, users } = getCollections(db);
    const job = await jobs.findOne({ id: jobId });
    if (!job) {
      res.status(404).json({ error: 'Job listing not found.' });
      return;
    }

    const authUser = await resolveAuthUser(req);
    const appDoc: JobApplication = {
      id: `app-${crypto.randomUUID()}`,
      jobId: job.id,
      jobTitle: job.title,
      companyName: job.companyName,
      applicantId: authUser?.id,
      applicantName,
      applicantEmail,
      phone,
      cvFileName,
      coverNote,
      status: 'Submitted',
      createdAt: new Date().toISOString(),
    };

    await applications.insertOne(appDoc);
    if (authUser) {
      await users.updateOne(
        { id: authUser.id },
        { $addToSet: { appliedJobIds: job.id } },
      );
    }

    res.status(201).json({ application: stripMongoId(appDoc) });
  });

  app.patch('/api/applications/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
    const db = (await getDb())!;
    const user = req.authUser!;
    const appId = sanitizeString(req.params.id, 120);
    const nextStatus = req.body?.status as ApplicationStatus;
    if (!VALID_APP_STATUS.has(nextStatus)) {
      res.status(400).json({ error: 'Invalid application status.' });
      return;
    }

    const { applications, jobs } = getCollections(db);
    const existing = await applications.findOne({ id: appId });
    if (!existing) {
      res.status(404).json({ error: 'Application not found.' });
      return;
    }

    if (user.role !== 'admin') {
      const job = await jobs.findOne({ id: existing.jobId });
      if (!job || job.ownerId !== user.id) {
        res.status(403).json({ error: 'Only the hiring employer or an Admin can update this application.' });
        return;
      }
    }

    await applications.updateOne({ id: appId }, { $set: { status: nextStatus } });
    res.json({ application: stripMongoId({ ...existing, status: nextStatus }) });
  });

  // Saved Jobs & Shortlisted CVs (persisted on user document)
  app.post('/api/users/saved-jobs/:jobId', requireAuth, async (req: AuthenticatedRequest, res) => {
    const db = (await getDb())!;
    const user = req.authUser!;
    const jobId = sanitizeString(req.params.jobId, 120);
    const { users } = getCollections(db);
    const current = Array.isArray(user.savedJobIds) ? user.savedJobIds : [];
    const exists = current.includes(jobId);

    await users.updateOne(
      { id: user.id },
      exists ? { $pull: { savedJobIds: jobId } } : { $addToSet: { savedJobIds: jobId } },
    );
    const next = exists ? current.filter((id) => id !== jobId) : [...current, jobId];
    res.json({ savedJobIds: next, saved: !exists });
  });

  app.post('/api/users/shortlist/:profileId', requireAuth, requireRoles('employer', 'admin'), async (req: AuthenticatedRequest, res) => {
    const db = (await getDb())!;
    const user = req.authUser!;
    const profileId = sanitizeString(req.params.profileId, 120);
    const { users } = getCollections(db);
    const current = Array.isArray(user.shortlistedIds) ? user.shortlistedIds : [];
    const exists = current.includes(profileId);

    await users.updateOne(
      { id: user.id },
      exists ? { $pull: { shortlistedIds: profileId } } : { $addToSet: { shortlistedIds: profileId } },
    );
    const next = exists ? current.filter((id) => id !== profileId) : [...current, profileId];
    res.json({ shortlistedIds: next, shortlisted: !exists });
  });

  // Contact Detail Requests (Employers create; Admins view & manage in Admin Dashboard)
  app.post('/api/contact-requests', requireAuth, requireRoles('employer'), async (req: AuthenticatedRequest, res) => {
    const db = (await getDb())!;
    const user = req.authUser!;
    const profileId = sanitizeString(req.body?.profileId, 120);
    const message = sanitizeString(req.body?.message, 600) || undefined;

    if (!profileId) {
      res.status(400).json({ error: 'Candidate profile ID is required.' });
      return;
    }

    const { profiles, contactRequests } = getCollections(db);
    const profile = await profiles.findOne({ id: profileId });
    if (!profile) {
      res.status(404).json({ error: 'Candidate profile not found.' });
      return;
    }

    const existing = await contactRequests.findOne({
      profileId,
      employerId: user.id,
      status: { $in: ['Pending', 'Approved'] },
    });
    if (existing) {
      res.status(409).json({
        error: `You already submitted a contact request for Profile ${profile.code}.`,
      });
      return;
    }

    const doc: ContactRequest = {
      id: `creq-${crypto.randomUUID()}`,
      profileId: profile.id,
      profileCode: profile.code,
      profileCategory: profile.preferredCategory,
      employerId: user.id,
      employerName: user.name,
      employerEmail: user.email,
      companyName: user.companyName,
      message,
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };

    await contactRequests.insertOne(doc);
    res.status(201).json({ contactRequest: stripMongoId(doc) });
  });

  app.get('/api/admin/contact-requests', requireAuth, requireRoles('admin'), async (_req, res) => {
    const db = (await getDb())!;
    const { contactRequests } = getCollections(db);
    const docs = await contactRequests.find({}).sort({ createdAt: -1 }).toArray();
    res.json({ contactRequests: docs.map(stripMongoId) });
  });

  app.patch('/api/admin/contact-requests/:id', requireAuth, requireRoles('admin'), async (req, res) => {
    const db = (await getDb())!;
    const reqId = sanitizeString(req.params.id, 120);
    const nextStatus = req.body?.status as ContactRequestStatus;
    if (!VALID_CONTACT_STATUS.has(nextStatus)) {
      res.status(400).json({ error: 'Invalid contact request status.' });
      return;
    }

    const { contactRequests } = getCollections(db);
    const existing = await contactRequests.findOne({ id: reqId });
    if (!existing) {
      res.status(404).json({ error: 'Contact request not found.' });
      return;
    }

    await contactRequests.updateOne({ id: reqId }, { $set: { status: nextStatus } });
    res.json({ contactRequest: stripMongoId({ ...existing, status: nextStatus }) });
  });

  app.delete('/api/admin/contact-requests/:id', requireAuth, requireRoles('admin'), async (req, res) => {
    const db = (await getDb())!;
    const reqId = sanitizeString(req.params.id, 120);
    const { contactRequests } = getCollections(db);
    const result = await contactRequests.deleteOne({ id: reqId });
    if (result.deletedCount === 0) {
      res.status(404).json({ error: 'Contact request not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Public Contact Form Messages (stored in MongoDB; readable/manageable only by Admins)
  app.post('/api/contact-messages', async (req, res) => {
    const db = await getDb();
    if (!db) {
      res.status(503).json({
        error: isDbConfigured()
          ? 'Could not reach MongoDB right now. Please try again shortly.'
          : 'MongoDB is not configured yet. Add MONGODB_URI to save contact messages.',
      });
      return;
    }

    const ipKey = req.ip || 'unknown';
    if (isContactRateLimited(ipKey)) {
      res.status(429).json({
        error: 'Too many messages sent recently. Please wait a few minutes and try again.',
      });
      return;
    }

    const name = sanitizeString(req.body?.name, 120);
    const email = sanitizeString(req.body?.email, 200).toLowerCase();
    const rawSubject = sanitizeString(req.body?.subject, 120);
    const subject = ALLOWED_CONTACT_SUBJECTS.has(rawSubject) ? rawSubject : 'General Inquiry';
    const message = sanitizeString(req.body?.message, 3000);

    if (!name) {
      res.status(400).json({ error: 'Please enter your full name.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    if (message.length < 5) {
      res.status(400).json({ error: 'Please enter a brief message.' });
      return;
    }

    const doc: ContactMessage = {
      id: `cmsg-${crypto.randomUUID()}`,
      name,
      email,
      subject,
      message,
      status: 'New',
      createdAt: new Date().toISOString(),
    };

    const { contactMessages } = getCollections(db);
    await contactMessages.insertOne(doc);
    res.status(201).json({ contactMessage: stripMongoId(doc) });
  });

  app.get('/api/admin/contact-messages', requireAuth, requireRoles('admin'), async (_req, res) => {
    const db = (await getDb())!;
    const { contactMessages } = getCollections(db);
    const docs = await contactMessages.find({}).sort({ createdAt: -1 }).toArray();
    res.json({ contactMessages: docs.map(stripMongoId) });
  });

  app.patch('/api/admin/contact-messages/:id', requireAuth, requireRoles('admin'), async (req, res) => {
    const db = (await getDb())!;
    const msgId = sanitizeString(req.params.id, 120);
    const nextStatus = req.body?.status as ContactMessageStatus;
    if (!VALID_CONTACT_MESSAGE_STATUS.has(nextStatus)) {
      res.status(400).json({ error: 'Invalid message status.' });
      return;
    }

    const { contactMessages } = getCollections(db);
    const existing = await contactMessages.findOne({ id: msgId });
    if (!existing) {
      res.status(404).json({ error: 'Contact message not found.' });
      return;
    }

    await contactMessages.updateOne({ id: msgId }, { $set: { status: nextStatus } });
    res.json({ contactMessage: stripMongoId({ ...existing, status: nextStatus }) });
  });

  app.delete('/api/admin/contact-messages/:id', requireAuth, requireRoles('admin'), async (req, res) => {
    const db = (await getDb())!;
    const msgId = sanitizeString(req.params.id, 120);
    const { contactMessages } = getCollections(db);
    const result = await contactMessages.deleteOne({ id: msgId });
    if (result.deletedCount === 0) {
      res.status(404).json({ error: 'Contact message not found.' });
      return;
    }
    res.json({ ok: true });
  });

  // Job Alerts
  app.post('/api/alerts', async (req, res) => {
    const db = await getDb();
    if (!db) {
      res.status(503).json({ error: 'MongoDB is not connected yet. Add MONGODB_URI to save alerts.' });
      return;
    }

    const email = sanitizeString(req.body?.email, 200).toLowerCase();
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Please provide a valid email address.' });
      return;
    }

    const frequency: 'Daily' | 'Weekly' = req.body?.frequency === 'Weekly' ? 'Weekly' : 'Daily';
    const authUser = await resolveAuthUser(req);
    const doc = {
      id: `alert-${crypto.randomUUID()}`,
      userId: authUser?.id,
      keywords: sanitizeString(req.body?.keywords, 160),
      category: sanitizeString(req.body?.category, 100) || 'IT, new technologies',
      region: sanitizeString(req.body?.region, 80) || 'Greater Accra',
      frequency,
      email,
      createdAt: new Date().toISOString(),
    };

    const { alerts } = getCollections(db);
    await alerts.insertOne(doc);
    res.status(201).json({ alert: stripMongoId(doc) });
  });

  app.delete('/api/alerts/:id', requireAuth, async (req: AuthenticatedRequest, res) => {
    const db = (await getDb())!;
    const user = req.authUser!;
    const alertId = sanitizeString(req.params.id, 120);
    const { alerts } = getCollections(db);
    const existing = await alerts.findOne({ id: alertId });
    if (!existing) {
      res.status(404).json({ error: 'Job alert not found.' });
      return;
    }
    if (user.role !== 'admin' && existing.userId !== user.id) {
      res.status(403).json({ error: 'You can only delete your own alerts.' });
      return;
    }
    await alerts.deleteOne({ id: alertId });
    res.json({ ok: true });
  });

  // Admin: User Management & Platform Settings
  app.get('/api/admin/users', requireAuth, requireRoles('admin'), async (_req, res) => {
    const db = (await getDb())!;
    const { users } = getCollections(db);
    const docs = await users.find({}).sort({ createdAt: -1 }).toArray();
    res.json({ users: docs.map(toPublicUser) });
  });

  app.patch('/api/admin/users/:id', requireAuth, requireRoles('admin'), async (req: AuthenticatedRequest, res) => {
    const db = (await getDb())!;
    const actor = req.authUser!;
    const targetId = sanitizeString(req.params.id, 120);
    const { users } = getCollections(db);
    const target = await users.findOne({ id: targetId });
    if (!target) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }

    const update: Partial<DbUserDoc> = {};
    if (req.body?.role !== undefined) {
      const nextRole = req.body.role as UserRole;
      if (!VALID_ROLES.has(nextRole)) {
        res.status(400).json({ error: 'Invalid role.' });
        return;
      }
      if (target.id === actor.id && nextRole !== 'admin') {
        res.status(400).json({ error: 'You cannot remove your own Admin access.' });
        return;
      }
      update.role = nextRole;
    }

    if (req.body?.status !== undefined) {
      const nextStatus = req.body.status === 'suspended' ? 'suspended' : 'active';
      if (target.id === actor.id && nextStatus === 'suspended') {
        res.status(400).json({ error: 'You cannot suspend your own Admin account.' });
        return;
      }
      update.status = nextStatus;
    }

    await users.updateOne({ id: targetId }, { $set: update });
    const fresh = await users.findOne({ id: targetId });
    if (update.role && fresh?.clerkUserId) {
      const clerkClient = getClerkClient();
      if (clerkClient) {
        try {
          await clerkClient.users.updateUserMetadata(fresh.clerkUserId, {
            publicMetadata: { role: update.role },
          });
        } catch {
          // ignore metadata sync error
        }
      }
    }
    res.json({ user: fresh ? toPublicUser(fresh) : toPublicUser(target) });
  });

  app.delete('/api/admin/users/:id', requireAuth, requireRoles('admin'), async (req: AuthenticatedRequest, res) => {
    const db = (await getDb())!;
    const actor = req.authUser!;
    const targetId = sanitizeString(req.params.id, 120);
    if (targetId === actor.id) {
      res.status(400).json({ error: 'You cannot delete your own Admin account.' });
      return;
    }
    const { users } = getCollections(db);
    const existing = await users.findOne({ id: targetId });
    if (!existing) {
      res.status(404).json({ error: 'User not found.' });
      return;
    }
    await users.deleteOne({ id: targetId });
    if (existing.clerkUserId) {
      const clerkClient = getClerkClient();
      if (clerkClient) {
        try {
          await clerkClient.users.deleteUser(existing.clerkUserId);
        } catch {
          // ignore if already removed in Clerk
        }
      }
    }
    res.json({ ok: true });
  });

  app.patch('/api/settings', requireAuth, requireRoles('admin'), async (req, res) => {
    const db = (await getDb())!;
    const { settings } = getCollections(db);
    const current = await readSettings(db);
    const next: PlatformSettings = {
      requireJobApproval:
        typeof req.body?.requireJobApproval === 'boolean'
          ? req.body.requireJobApproval
          : current.requireJobApproval,
      allowPublicSignup:
        typeof req.body?.allowPublicSignup === 'boolean'
          ? req.body.allowPublicSignup
          : current.allowPublicSignup,
      announcement:
        typeof req.body?.announcement === 'string'
          ? sanitizeString(req.body.announcement, 240)
          : current.announcement,
    };

    await settings.updateOne(
      { _id: 'platform' },
      { $set: next },
      { upsert: true },
    );
    res.json({ settings: next });
  });

  // Return JSON 404 for unknown API paths
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found.' });
  });

  // Dev Vite middleware vs Production static dist/
  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.resolve(distPath, 'index.html'));
      });
    }
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`GhanaJob server listening on http://localhost:${port}`);
    // Trigger initial non-blocking connection attempt if configured
    if (isDbConfigured()) {
      void getDb();
    }
  });
}

createApp().catch((err) => {
  console.error('Fatal server startup error:', err);
  process.exit(1);
});
