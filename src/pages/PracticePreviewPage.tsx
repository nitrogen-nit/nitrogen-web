import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { MainLayout } from '../components/MainLayout';
import { pathOf, stepUrl } from '../data/topicPaths';
import {
  loadAttemptDetail,
  saveDemoAttemptOption,
} from '../services/practiceRepository';
import { formatTopicMeta } from '../services/practiceSelectors';
import type { PracticeAttempt, PracticeTopic } from '../types/practice';

export function PracticePreviewPage() {
  const { attemptId } = useParams<{ attemptId: string }>();

  const [isLoading, setIsLoading] = useState(true);
  const [attempt, setAttempt] = useState<PracticeAttempt | null>(null);
  const [topic, setTopic] = useState<PracticeTopic | null>(null);
  const [selectedOptionId, setSelectedOptionId] = useState<string>('');
  const [savedNotice, setSavedNotice] = useState<string>('');

  useEffect(() => {
    let active = true;

    async function load() {
      setIsLoading(true);
      setSavedNotice('');

      if (!attemptId) {
        setAttempt(null);
        setTopic(null);
        setIsLoading(false);
        return;
      }

      const detail = await loadAttemptDetail(attemptId);
      if (!active) {
        return;
      }

      if (!detail) {
        setAttempt(null);
        setTopic(null);
        document.title = 'Nitrogen · Không tìm thấy lượt luyện tập';
      } else {
        setAttempt(detail.attempt);
        setTopic(detail.topic);
        setSelectedOptionId(detail.attempt.selectedOptionId ?? '');
        document.title = `Nitrogen · ${detail.topic.title}`;
      }
      setIsLoading(false);
    }

    void load();

    return () => {
      active = false;
    };
  }, [attemptId]);

  async function handleSelectOption(optionId: string) {
    if (!attempt) {
      return;
    }

    setSelectedOptionId(optionId);
    const updated = await saveDemoAttemptOption(attempt.id, optionId);
    if (updated) {
      setAttempt(updated);
      setSavedNotice('Đã lưu lựa chọn cho lượt luyện tập này.');
    }
  }

  return (
    <MainLayout>
      <div className="practice-container">
        <Link to="/dashboard" className="back-link">
          ← Quay lại tổng quan
        </Link>

        {isLoading ? (
          <p className="save-note">Đang tải lượt luyện tập…</p>
        ) : !attempt || !topic ? (
          <section className="not-found-panel" role="alert">
            <h1>Không tìm thấy lượt luyện tập</h1>
            <p>
              Mã lượt luyện tập không tồn tại hoặc đã hết hạn trong phiên trình duyệt này.
            </p>
            <Link to="/dashboard" className="btn-primary">
              Quay lại tổng quan
            </Link>
          </section>
        ) : (
          <>
            <header className="preview-header">
              <p className="preview-label">Bản xem trước · 1 câu mẫu</p>
              <h1 className="preview-title">{topic.title}</h1>
              <p className="preview-meta">{formatTopicMeta(topic)}</p>
            </header>

            <section className="question-panel" aria-labelledby="sample-question-prompt">
              <p id="sample-question-prompt" className="question-prompt">
                Câu 1. {topic.sampleQuestion.prompt}
              </p>

              <ul className="option-list">
                {topic.sampleQuestion.options.map((option) => {
                  const isSelected = selectedOptionId === option.id;
                  return (
                    <li key={option.id} className="option-item">
                      <label
                        className={`option-label${isSelected ? ' option-label-selected' : ''}`}
                      >
                        <input
                          type="radio"
                          name={topic.sampleQuestion.id}
                          value={option.id}
                          checked={isSelected}
                          onChange={() => void handleSelectOption(option.id)}
                          className="option-radio"
                        />
                        <span className="option-key">{option.label}.</span>
                        <span className="option-text">{option.text}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            </section>

            {pathOf(topic.id).length > 0 && (
              <section className="practice-path" aria-labelledby="practice-path-title">
                <h2 id="practice-path-title">Chưa chắc? Xem mô phỏng</h2>
                <ol>
                  {pathOf(topic.id).map((step) => (
                    <li key={`${step.kind}-${step.id}`}>
                      <Link to={stepUrl(topic.id, step)}>{step.label}</Link>
                      <span>{step.goal}</span>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            <div className="preview-footer">
              <p className="save-note" aria-live="polite">
                {savedNotice ||
                  (selectedOptionId
                    ? 'Lựa chọn đã được lưu lại từ lần mở trước.'
                    : 'Chọn một đáp án để kiểm tra trạng thái tiếp tục khi quay về Tổng quan.')}
              </p>

              <Link to="/dashboard" className="btn-primary">
                Quay lại tổng quan
              </Link>
            </div>
          </>
        )}
      </div>
    </MainLayout>
  );
}

