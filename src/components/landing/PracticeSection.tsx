import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  buildLandingPracticeItems,
  DEFAULT_LANDING_TOPIC_ID,
  type LandingPracticeItem,
} from '../../data/landingPracticeLookup';
import {
  clearDemoAttemptOption,
  getDataMode,
  peekDemoAttempts,
  saveDemoAttemptOption,
  startOrResumeTopicAttempt,
} from '../../services/practiceRepository';
import { getActiveAttemptForTopic } from '../../services/practiceSelectors';

const LAST_TOPIC_STORAGE_KEY = 'nitrogen.landing.lastTopicId.v1';

interface CheckedTopicRecord {
  optionId: string;
  attemptId?: string;
}

interface PracticeSectionProps {
  isSignedIn: boolean;
}

function readStoredTopicId(items: LandingPracticeItem[]): string {
  try {
    const saved = window.sessionStorage.getItem(LAST_TOPIC_STORAGE_KEY);
    if (saved && items.some((item) => item.topic.id === saved)) {
      return saved;
    }
  } catch {
    // Bỏ qua lỗi đọc bộ nhớ phiên.
  }

  if (items.some((item) => item.topic.id === DEFAULT_LANDING_TOPIC_ID)) {
    return DEFAULT_LANDING_TOPIC_ID;
  }
  return items[0]?.topic.id ?? '';
}

function readInitialCheckedMap(
  items: LandingPracticeItem[],
): Record<string, CheckedTopicRecord> {
  if (getDataMode() !== 'mock') {
    return {};
  }

  const attempts = peekDemoAttempts();
  const map: Record<string, CheckedTopicRecord> = {};

  for (const item of items) {
    const active = getActiveAttemptForTopic(attempts, item.topic.id);
    if (active && active.selectedOptionId) {
      map[item.topic.id] = {
        optionId: active.selectedOptionId,
        attemptId: active.id,
      };
    }
  }

  return map;
}

export function getNextCyclicTopicId(
  items: LandingPracticeItem[],
  currentTopicId: string,
  checkedByTopic: Record<string, CheckedTopicRecord>,
): string {
  if (items.length === 0) {
    return currentTopicId;
  }

  const currentIndex = Math.max(
    0,
    items.findIndex((item) => item.topic.id === currentTopicId),
  );

  for (let offset = 1; offset <= items.length; offset += 1) {
    const candidate = items[(currentIndex + offset) % items.length];
    if (!checkedByTopic[candidate.topic.id]) {
      return candidate.topic.id;
    }
  }

  return items[(currentIndex + 1) % items.length].topic.id;
}

export function PracticeSection({ isSignedIn }: PracticeSectionProps) {
  const items = useMemo(() => buildLandingPracticeItems(), []);

  const [activeTopicId, setActiveTopicId] = useState<string>(() =>
    readStoredTopicId(items),
  );
  const [checkedByTopic, setCheckedByTopic] = useState<
    Record<string, CheckedTopicRecord>
  >(() => readInitialCheckedMap(items));
  const [draftOptionByTopic, setDraftOptionByTopic] = useState<
    Record<string, string>
  >({});
  const [persistenceNotice, setPersistenceNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const legendRef = useRef<HTMLLegendElement | null>(null);
  const firstRadioRef = useRef<HTMLInputElement | null>(null);
  const nextActionRef = useRef<HTMLButtonElement | null>(null);
  const focusFirstRadioAfterRetryRef = useRef(false);

  const currentItem =
    items.find((item) => item.topic.id === activeTopicId) ?? items[0];

  useEffect(() => {
    try {
      if (activeTopicId) {
        window.sessionStorage.setItem(LAST_TOPIC_STORAGE_KEY, activeTopicId);
      }
    } catch {
      // Giữ bài học dùng được ngay cả khi trình duyệt chặn sessionStorage.
    }
  }, [activeTopicId]);

  useEffect(() => {
    if (focusFirstRadioAfterRetryRef.current) {
      focusFirstRadioAfterRetryRef.current = false;
      firstRadioRef.current?.focus();
    }
  }, [checkedByTopic, activeTopicId]);

  if (!currentItem) {
    return null;
  }

  const checkedRecord = checkedByTopic[currentItem.topic.id];
  const isChecked = Boolean(checkedRecord);
  const selectedOptionId = isChecked
    ? checkedRecord.optionId
    : (draftOptionByTopic[currentItem.topic.id] ?? '');
  const isCorrect =
    isChecked && checkedRecord.optionId === currentItem.correctOptionId;

  const checkedCount = items.filter((item) =>
    Boolean(checkedByTopic[item.topic.id]),
  ).length;
  const correctCount = items.filter((item) => {
    const rec = checkedByTopic[item.topic.id];
    return Boolean(rec) && rec.optionId === item.correctOptionId;
  }).length;

  const allChecked = checkedCount === items.length;
  const allCorrect = correctCount === items.length;
  const progressPercent = items.length > 0 ? (checkedCount / items.length) * 100 : 0;

  function handleSelectTopic(topicId: string) {
    setActiveTopicId(topicId);
    setPersistenceNotice(null);

    if (window.innerWidth <= 760) {
      window.requestAnimationFrame(() => {
        legendRef.current?.focus();
        legendRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        });
      });
    }
  }

  async function handleCheckAnswer(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedOptionId || isChecked || isSubmitting) {
      return;
    }

    setIsSubmitting(true);
    setPersistenceNotice(null);

    try {
      if (getDataMode() === 'mock') {
        const attempt = await startOrResumeTopicAttempt(currentItem.topic);
        await saveDemoAttemptOption(attempt.id, selectedOptionId);
        setCheckedByTopic((prev) => ({
          ...prev,
          [currentItem.topic.id]: {
            optionId: selectedOptionId,
            attemptId: attempt.id,
          },
        }));
      } else {
        setCheckedByTopic((prev) => ({
          ...prev,
          [currentItem.topic.id]: {
            optionId: selectedOptionId,
          },
        }));
        setPersistenceNotice(
          'Đáp án đã được kiểm tra trực tiếp. Hãy đăng nhập để lưu lịch sử luyện tập vào tài khoản của bạn.',
        );
      }
    } catch {
      setCheckedByTopic((prev) => ({
        ...prev,
        [currentItem.topic.id]: {
          optionId: selectedOptionId,
        },
      }));
      setPersistenceNotice(
        'Trình duyệt không cho phép lưu tạm, nên đáp án sẽ đặt lại khi tải lại trang.',
      );
    } finally {
      setIsSubmitting(false);
      window.requestAnimationFrame(() => {
        nextActionRef.current?.focus();
      });
    }
  }

  async function handleTryAgain() {
    setPersistenceNotice(null);
    const existingAttemptId = checkedRecord?.attemptId;

    if (getDataMode() === 'mock' && existingAttemptId) {
      try {
        await clearDemoAttemptOption(existingAttemptId);
      } catch {
        setPersistenceNotice(
          'Không thể xóa bộ nhớ tạm của trình duyệt, nhưng bạn vẫn có thể chọn lại đáp án.',
        );
      }
    }

    focusFirstRadioAfterRetryRef.current = true;
    setCheckedByTopic((prev) => {
      const next = { ...prev };
      delete next[currentItem.topic.id];
      return next;
    });
    setDraftOptionByTopic((prev) => {
      const next = { ...prev };
      delete next[currentItem.topic.id];
      return next;
    });
  }

  function handleNextTopic() {
    const nextId = getNextCyclicTopicId(items, currentItem.topic.id, checkedByTopic);
    setActiveTopicId(nextId);
    setPersistenceNotice(null);
    window.requestAnimationFrame(() => {
      legendRef.current?.focus();
    });
  }

  return (
    <section
      id="practice"
      className="landing-section landing-practice"
      aria-labelledby="practice-heading"
    >
      <div className="landing-container">
        <div className="landing-section-header">
          <h2 id="practice-heading" className="landing-h2">
            Luyện tập Hóa học
          </h2>
          <p className="landing-section-lead">
            Thử ngay một câu trắc nghiệm Hóa học 10 cho mỗi chủ đề. Bạn có thể kiểm tra đáp án mà không cần đăng nhập.
          </p>
        </div>

        <div className="practice-layout">
          <aside className="practice-topics-col" aria-label="Danh sách chủ đề Hóa học 10">
            <div className="practice-progress-header">
              <p className="practice-progress-text" aria-live="polite">
                Đã kiểm tra {checkedCount} / {items.length} câu
              </p>
              <div className="practice-progress-track" aria-hidden="true">
                <div
                  className="practice-progress-fill"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            <ul className="practice-topic-list">
              {items.map((item) => {
                const isSelected = item.topic.id === currentItem.topic.id;
                const record = checkedByTopic[item.topic.id];
                const isTopicCorrect =
                  Boolean(record) && record.optionId === item.correctOptionId;

                return (
                  <li key={item.topic.id} className="practice-topic-item">
                    <button
                      type="button"
                      className={`practice-topic-btn${isSelected ? ' practice-topic-btn-active' : ''}`}
                      aria-current={isSelected ? 'true' : undefined}
                      onClick={() => handleSelectTopic(item.topic.id)}
                    >
                      <span className="practice-topic-name">{item.topicTitle}</span>
                      {isTopicCorrect && (
                        <span
                          className="practice-topic-check"
                          aria-label="Đã trả lời đúng"
                        >
                          ✓
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </aside>

          <div className="practice-exercise-col">
            <form onSubmit={(event) => void handleCheckAnswer(event)}>
              <fieldset className="practice-fieldset">
                <legend
                  ref={legendRef}
                  tabIndex={-1}
                  className="practice-question-legend"
                >
                  {currentItem.prompt}
                </legend>

                <div className="practice-options" role="radiogroup">
                  {currentItem.options.map((option, index) => {
                    const isOptionSelected = selectedOptionId === option.id;
                    const isOptionCorrect =
                      isChecked && option.id === currentItem.correctOptionId;
                    const isOptionWrong =
                      isChecked &&
                      isOptionSelected &&
                      option.id !== currentItem.correctOptionId;

                    let rowClass = 'practice-option-row';
                    if (isOptionCorrect) {
                      rowClass += ' practice-option-correct';
                    } else if (isOptionWrong) {
                      rowClass += ' practice-option-wrong';
                    } else if (isOptionSelected) {
                      rowClass += ' practice-option-selected';
                    }

                    const inputId = `landing-opt-${currentItem.questionId}-${option.id}`;

                    return (
                      <label key={option.id} htmlFor={inputId} className={rowClass}>
                        <input
                          ref={index === 0 ? firstRadioRef : undefined}
                          id={inputId}
                          type="radio"
                          name={`landing-question-${currentItem.questionId}`}
                          value={option.id}
                          checked={isOptionSelected}
                          disabled={isChecked}
                          onChange={() =>
                            setDraftOptionByTopic((prev) => ({
                              ...prev,
                              [currentItem.topic.id]: option.id,
                            }))
                          }
                          className="practice-radio"
                        />
                        <span className="practice-option-text">{option.text}</span>

                        {isOptionCorrect && (
                          <span className="practice-option-tag practice-tag-correct">
                            Đáp án đúng
                          </span>
                        )}
                        {isOptionWrong && (
                          <span className="practice-option-tag practice-tag-wrong">
                            Lựa chọn của bạn
                          </span>
                        )}
                      </label>
                    );
                  })}
                </div>
              </fieldset>

              <div className="practice-actions">
                {!isChecked ? (
                  <button
                    type="submit"
                    className="landing-btn-primary"
                    disabled={!selectedOptionId || isSubmitting}
                  >
                    Kiểm tra đáp án
                  </button>
                ) : (
                  <>
                    <button
                      ref={nextActionRef}
                      type="button"
                      className="landing-btn-primary"
                      onClick={handleNextTopic}
                    >
                      {allChecked ? 'Xem lại chủ đề tiếp theo' : 'Câu tiếp theo'}
                    </button>

                    <button
                      type="button"
                      className="landing-secondary-btn"
                      onClick={() => void handleTryAgain()}
                    >
                      Thử lại
                    </button>
                  </>
                )}
              </div>

              <div className="practice-live-region" aria-live="polite">
                {isChecked && (
                  <div
                    className={`practice-feedback landing-feedback-enter ${isCorrect ? 'practice-feedback-correct' : 'practice-feedback-wrong'}`}
                  >
                    <p className="practice-feedback-status">
                      {isCorrect ? 'Chính xác' : 'Chưa chính xác'}
                    </p>
                    <p className="practice-feedback-body">
                      <strong>{currentItem.explanationLead}</strong>{' '}
                      {currentItem.explanationBody}
                    </p>
                  </div>
                )}

                {allCorrect && (
                  <div className="practice-complete-strip landing-feedback-enter">
                    <div className="practice-complete-text">
                      <strong>Hoàn thành cả 3 chủ đề mẫu.</strong> Đáp án của bạn đã sẵn sàng trong bảng Tổng quan học tập.
                    </div>
                    <Link
                      to={isSignedIn ? '/dashboard' : '/login'}
                      className="landing-secondary-link"
                    >
                      Mở bảng Tổng quan →
                    </Link>
                  </div>
                )}

                {persistenceNotice && (
                  <p className="practice-persistence-note">{persistenceNotice}</p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
