import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { BookIcon } from '../components/ChemistryGraphics';
import { ContinuePracticeCard } from '../components/ContinuePracticeCard';
import { LabShowcase } from '../components/LabShowcase';
import { MainLayout } from '../components/MainLayout';
import { TopicCard } from '../components/TopicCard';
import { DEMO_PROFILE } from '../data/mockPracticeData';
import {
  loadDashboardData,
  startOrResumeTopicAttempt,
} from '../services/practiceRepository';
import {
  getTopicActionKind,
  resolveActiveBannerState,
} from '../services/practiceSelectors';
import type {
  GradeOption,
  PracticeAttempt,
  PracticeTopic,
  StudentProfile,
} from '../types/practice';

export function DashboardPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const [grades, setGrades] = useState<GradeOption[]>([]);
  const [selectedGradeId, setSelectedGradeId] = useState<string>('');
  const [topics, setTopics] = useState<PracticeTopic[]>([]);
  const [attempts, setAttempts] = useState<PracticeAttempt[]>([]);
  const [profile, setProfile] = useState<StudentProfile>(DEMO_PROFILE);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [busyTopicId, setBusyTopicId] = useState<string | null>(null);

  const inFlightTopicsRef = useRef<Set<string>>(new Set());

  const fetchDashboard = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    setActionError(null);

    try {
      const data = await loadDashboardData();
      setGrades(data.grades);
      setTopics(data.topics);
      setAttempts(data.attempts);
      setProfile(data.profile);
      setSelectedGradeId((current) => {
        if (current && data.grades.some((grade) => grade.id === current)) {
          return current;
        }
        return data.grades[0]?.id ?? '';
      });
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : 'Không thể tải dữ liệu luyện tập. Vui lòng thử lại.';
      setLoadError(message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    document.title = 'Nitrogen · Tổng quan học tập';
    void fetchDashboard();
  }, [fetchDashboard]);

  useEffect(() => {
    if (location.hash === '#topics') {
      const section = document.getElementById('topics');
      section?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [location.hash]);

  const filteredTopics = useMemo(
    () =>
      selectedGradeId
        ? topics.filter((topic) => topic.gradeId === selectedGradeId)
        : topics,
    [topics, selectedGradeId],
  );

  const filteredAttempts = useMemo(
    () =>
      selectedGradeId
        ? attempts.filter((attempt) => attempt.gradeId === selectedGradeId)
        : attempts,
    [attempts, selectedGradeId],
  );

  const bannerState = useMemo(
    () =>
      resolveActiveBannerState({
        topics: filteredTopics,
        attempts: filteredAttempts,
        isLoading,
        error: loadError,
      }),
    [filteredTopics, filteredAttempts, isLoading, loadError],
  );

  const handleTopicAction = useCallback(
    async (topic: PracticeTopic) => {
      if (inFlightTopicsRef.current.has(topic.id)) {
        return;
      }

      inFlightTopicsRef.current.add(topic.id);
      setBusyTopicId(topic.id);
      setActionError(null);

      try {
        const attempt = await startOrResumeTopicAttempt(topic);
        setAttempts((prev) => {
          const exists = prev.some((item) => item.id === attempt.id);
          return exists ? prev : [attempt, ...prev];
        });
        navigate(`/practice/${encodeURIComponent(attempt.id)}`);
      } catch (error) {
        const message =
          error instanceof Error
            ? error.message
            : 'Không mở được lượt luyện tập. Hãy thử lại.';
        setActionError(message);
      } finally {
        inFlightTopicsRef.current.delete(topic.id);
        setBusyTopicId((current) => (current === topic.id ? null : current));
      }
    },
    [navigate],
  );

  const activeGrade = grades.find((grade) => grade.id === selectedGradeId) ?? grades[0];

  return (
    <MainLayout profile={profile}>
      <div className="page-header">
        <h1 className="page-title">Tổng quan</h1>

        {activeGrade && (
          <div className="grade-control">
            {grades.length <= 1 ? (
              <span className="grade-static">
                <BookIcon />
                <span>{activeGrade.label}</span>
              </span>
            ) : (
              <>
                <BookIcon />
                <label htmlFor="grade-select" className="sr-only">
                  Chọn khối lớp
                </label>
                <select
                  id="grade-select"
                  className="grade-select"
                  value={selectedGradeId}
                  onChange={(event) => setSelectedGradeId(event.target.value)}
                >
                  {grades.map((grade) => (
                    <option key={grade.id} value={grade.id}>
                      {grade.label}
                    </option>
                  ))}
                </select>
              </>
            )}
          </div>
        )}
      </div>

      {actionError && (
        <p className="inline-feedback-error" role="alert">
          {actionError}
        </p>
      )}

      <ContinuePracticeCard
        bannerState={bannerState}
        busyTopicId={busyTopicId}
        onTopicAction={(topic) => void handleTopicAction(topic)}
        onRetry={() => void fetchDashboard()}
      />

      <section className="dashboard-lab" aria-labelledby="lab-heading">
        <h2 id="lab-heading" className="section-heading">
          Phòng thí nghiệm
        </h2>
        <LabShowcase />
      </section>

      <section id="topics" className="topics-section" aria-labelledby="topics-heading">
        <h2 id="topics-heading" className="section-heading">
          Luyện tập theo chủ đề
        </h2>

        {!isLoading && filteredTopics.length === 0 ? (
          <p className="topics-empty">Chưa có chủ đề luyện tập cho khối lớp này.</p>
        ) : (
          <div className="topic-grid">
            {filteredTopics.map((topic) => (
              <TopicCard
                key={topic.id}
                topic={topic}
                actionKind={getTopicActionKind(filteredAttempts, topic.id)}
                isBusy={busyTopicId === topic.id}
                onAction={(selectedTopic) => void handleTopicAction(selectedTopic)}
              />
            ))}
          </div>
        )}
      </section>
    </MainLayout>
  );
}

