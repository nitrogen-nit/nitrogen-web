import type { ReactNode } from 'react';
import { DEMO_PROFILE } from '../data/mockPracticeData';
import type { StudentProfile } from '../types/practice';
import { Navbar } from './Navbar';

interface MainLayoutProps {
  profile?: StudentProfile;
  children: ReactNode;
}

export function MainLayout({ profile = DEMO_PROFILE, children }: MainLayoutProps) {
  return (
    <div className="app-shell">
      <Navbar profile={profile} />
      <main className="main-content">
        <div className="container">{children}</div>
      </main>
    </div>
  );
}

