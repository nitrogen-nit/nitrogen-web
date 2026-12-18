import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DashboardPage } from './pages/DashboardPage';
import { DemoSignInPage } from './pages/DemoSignInPage';
import { LandingPage } from './pages/LandingPage';
import { PracticePreviewPage } from './pages/PracticePreviewPage';

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<DemoSignInPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/practice/:attemptId" element={<PracticePreviewPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
