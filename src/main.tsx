import { createRoot } from 'react-dom/client';
import { ClerkProvider } from '@clerk/clerk-react';
import App from './App.tsx';
import './index.css';

async function resolvePublishableKey(): Promise<string> {
  const fromVite = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY?.trim() || '';
  if (fromVite.startsWith('pk_')) return fromVite;

  try {
    const res = await fetch('/api/bootstrap');
    if (res.ok) {
      const data = (await res.json()) as { clerkPublishableKey?: unknown };
      const fromServer =
        typeof data.clerkPublishableKey === 'string' ? data.clerkPublishableKey.trim() : '';
      if (fromServer.startsWith('pk_')) return fromServer;
    }
  } catch {
    // ignore fetch error; fall back to unconfigured state
  }
  return '';
}

async function mount() {
  const root = createRoot(document.getElementById('root')!);
  const publishableKey = await resolvePublishableKey();

  root.render(
    publishableKey ? (
      <ClerkProvider publishableKey={publishableKey} afterSignOutUrl="/">
        <App clerkConfigured />
      </ClerkProvider>
    ) : (
      <App clerkConfigured={false} />
    ),
  );
}

void mount();
