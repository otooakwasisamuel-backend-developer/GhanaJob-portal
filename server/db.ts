import { MongoClient, type Collection, type Db } from 'mongodb';
import type {
  CandidateProfile,
  ContactMessage,
  ContactRequest,
  Job,
  JobAlert,
  JobApplication,
  PlatformSettings,
} from '../src/types.ts';
import { INITIAL_JOBS, INITIAL_PROFILES } from '../src/data/mockData.ts';
import type { DbUserDoc } from './auth.ts';

export interface DbAlertDoc extends JobAlert {
  userId?: string;
}

export interface DbSettingsDoc extends PlatformSettings {
  _id: string;
}

export const DEFAULT_SETTINGS: PlatformSettings = {
  requireJobApproval: false,
  allowPublicSignup: true,
  announcement: '',
};

let client: MongoClient | null = null;
let database: Db | null = null;
let lastError = '';
let connectPromise: Promise<Db | null> | null = null;
let lastAttemptAt = 0;

const RETRY_INTERVAL_MS = 10_000;

export function isDbConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI?.trim());
}

export function isDbConnected(): boolean {
  return database !== null;
}

export function getDbError(): string {
  return lastError;
}

async function seedIfEmpty(db: Db): Promise<void> {
  const jobsCol = db.collection<Job>('jobs');
  const profilesCol = db.collection<CandidateProfile>('profiles');
  const settingsCol = db.collection<DbSettingsDoc>('settings');

  const [jobCount, profileCount, settingsDoc] = await Promise.all([
    jobsCol.estimatedDocumentCount(),
    profilesCol.estimatedDocumentCount(),
    settingsCol.findOne({ _id: 'platform' }),
  ]);

  if (jobCount === 0 && INITIAL_JOBS.length > 0) {
    await jobsCol.insertMany(
      INITIAL_JOBS.map((j) => ({ ...j, status: j.status || 'active' })),
    );
  }

  if (profileCount === 0 && INITIAL_PROFILES.length > 0) {
    await profilesCol.insertMany(INITIAL_PROFILES.map((p) => ({ ...p })));
  }

  if (!settingsDoc) {
    await settingsCol.insertOne({ _id: 'platform', ...DEFAULT_SETTINGS });
  }
}

async function ensureIndexes(db: Db): Promise<void> {
  await Promise.all([
    db.collection('users').createIndex({ email: 1 }, { unique: true }),
    db.collection('users').createIndex({ id: 1 }, { unique: true }),
    db.collection('users').createIndex({ clerkUserId: 1 }, { unique: true, sparse: true }),
    db.collection('jobs').createIndex({ id: 1 }, { unique: true }),
    db.collection('jobs').createIndex({ ownerId: 1 }),
    db.collection('jobs').createIndex({ status: 1 }),
    db.collection('profiles').createIndex({ id: 1 }, { unique: true }),
    db.collection('profiles').createIndex({ ownerId: 1 }),
    db.collection('applications').createIndex({ id: 1 }, { unique: true }),
    db.collection('applications').createIndex({ jobId: 1 }),
    db.collection('applications').createIndex({ applicantId: 1 }),
    db.collection('alerts').createIndex({ id: 1 }, { unique: true }),
    db.collection('alerts').createIndex({ userId: 1 }),
    db.collection('contactRequests').createIndex({ id: 1 }, { unique: true }),
    db.collection('contactRequests').createIndex({ profileId: 1 }),
    db.collection('contactRequests').createIndex({ employerId: 1 }),
    db.collection('contactRequests').createIndex({ status: 1 }),
    db.collection('contactMessages').createIndex({ id: 1 }, { unique: true }),
    db.collection('contactMessages').createIndex({ status: 1 }),
    db.collection('contactMessages').createIndex({ createdAt: -1 }),
  ]);
}

export async function getDb(): Promise<Db | null> {
  if (database) return database;
  if (!isDbConfigured()) {
    lastError = 'MONGODB_URI is not configured yet.';
    return null;
  }

  if (connectPromise) return connectPromise;
  if (Date.now() - lastAttemptAt < RETRY_INTERVAL_MS) return null;

  lastAttemptAt = Date.now();
  const uri = process.env.MONGODB_URI!.trim();
  const dbName = process.env.MONGODB_DB_NAME?.trim() || undefined;

  connectPromise = (async () => {
    try {
      const nextClient = new MongoClient(uri, {
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 5000,
      });
      await nextClient.connect();
      const db = nextClient.db(dbName);
      await db.command({ ping: 1 });
      await ensureIndexes(db);
      await seedIfEmpty(db);
      client = nextClient;
      database = db;
      lastError = '';
      console.log(`Connected to MongoDB database "${db.databaseName}"`);
      return db;
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unable to connect to MongoDB.';
      lastError = message;
      database = null;
      if (client) {
        try {
          await client.close();
        } catch {
          // ignore close error
        }
        client = null;
      }
      console.error('MongoDB connection failed:', message);
      return null;
    } finally {
      connectPromise = null;
    }
  })();

  return connectPromise;
}

export interface Collections {
  users: Collection<DbUserDoc>;
  jobs: Collection<Job>;
  profiles: Collection<CandidateProfile>;
  applications: Collection<JobApplication>;
  alerts: Collection<DbAlertDoc>;
  contactRequests: Collection<ContactRequest>;
  contactMessages: Collection<ContactMessage>;
  settings: Collection<DbSettingsDoc>;
}

export function getCollections(db: Db): Collections {
  return {
    users: db.collection<DbUserDoc>('users'),
    jobs: db.collection<Job>('jobs'),
    profiles: db.collection<CandidateProfile>('profiles'),
    applications: db.collection<JobApplication>('applications'),
    alerts: db.collection<DbAlertDoc>('alerts'),
    contactRequests: db.collection<ContactRequest>('contactRequests'),
    contactMessages: db.collection<ContactMessage>('contactMessages'),
    settings: db.collection<DbSettingsDoc>('settings'),
  };
}

export function stripMongoId<T extends object>(doc: T): T {
  const copy = { ...(doc as Record<string, unknown>) };
  delete copy._id;
  return copy as T;
}
