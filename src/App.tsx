import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { DashboardPage } from './pages/DashboardPage';
import { DemoSignInPage } from './pages/DemoSignInPage';
import { LandingPage } from './pages/LandingPage';
import { PracticePreviewPage } from './pages/PracticePreviewPage';

// Tách riêng vì hai trang này kéo theo thư viện 3D.
const ReactionLabPage = lazy(() =>
  import('./pages/ReactionLabPage').then((module) => ({ default: module.ReactionLabPage })),
);
const ElementsPage = lazy(() =>
  import('./pages/ElementsPage').then((module) => ({ default: module.ElementsPage })),
);

export function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<DemoSignInPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/practice/:attemptId" element={<PracticePreviewPage />} />
        <Route
          path="/elements"
          element={
            <Suspense fallback={<p className="route-loading">Đang mở bảng tuần hoàn…</p>}>
              <ElementsPage />
            </Suspense>
          }
        />
        <Route
          path="/lab"
          element={
            <Suspense fallback={<p className="route-loading">Đang mở phòng thí nghiệm…</p>}>
              <ReactionLabPage />
            </Suspense>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
