import { getDataMode } from './practiceRepository';

const DEMO_SIGNIN_STORAGE_KEY = 'nitrogen.demo.studentSession.v1';

/**
 * Demo-only UI flag for the standalone sample profile (Minh Anh).
 * Never used to authorize protected backend routes or real authentication.
 */
export function isDemoStudentSignedIn(storage?: Storage): boolean {
  if (getDataMode() !== 'mock') {
    return false;
  }

  try {
    const store = storage ?? window.sessionStorage;
    return store.getItem(DEMO_SIGNIN_STORAGE_KEY) === 'active';
  } catch {
    return false;
  }
}

export function enterDemoStudentSession(storage?: Storage): void {
  if (getDataMode() !== 'mock') {
    return;
  }

  try {
    const store = storage ?? window.sessionStorage;
    store.setItem(DEMO_SIGNIN_STORAGE_KEY, 'active');
  } catch {
    // Keep demo usable even if sessionStorage is restricted.
  }
}

export function leaveDemoStudentSession(storage?: Storage): void {
  try {
    const store = storage ?? window.sessionStorage;
    store.removeItem(DEMO_SIGNIN_STORAGE_KEY);
  } catch {
    // Ignore storage errors on sign-out.
  }
}

