import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { pathOf, stepUrl, type PathStep } from '../data/topicPaths';
import { loadTopic, startOrResumeTopicAttempt } from '../services/practiceRepository';
import type { PracticeTopic } from '../types/practice';

interface TopicPathProps {
  topicId: string | null;
  current: Pick<PathStep, 'kind' | 'id'>;
  /** Trang thí nghiệm tự đổi thí nghiệm tại chỗ, không tải lại trang. */
  onOpenExperiment?: (id: string) => void;
}

/** Dải dẫn đường khi học sinh đi từ một chủ đề sang phần mô phỏng. */
export function TopicPath({ topicId, current, onOpenExperiment }: TopicPathProps) {
  const navigate = useNavigate();
  const [topic, setTopic] = useState<PracticeTopic | null>(null);
  const [error, setError] = useState('');
  const steps = pathOf(topicId);
  const index = steps.findIndex((step) => step.kind === current.kind && step.id === current.id);

  useEffect(() => {
    let active = true;
    setTopic(null);
    if (topicId) {
      void loadTopic(topicId).then((loaded) => active && setTopic(loaded));
    }
    return () => {
      active = false;
    };
  }, [topicId]);

  if (!topic || steps.length === 0) {
    return null;
  }

  async function practise(target: PracticeTopic) {
    try {
      const attempt = await startOrResumeTopicAttempt(target);
      navigate(`/practice/${encodeURIComponent(attempt.id)}`);
    } catch {
      setError('Không mở được bài tập. Hãy thử lại.');
    }
  }

  return (
    <nav className="topic-path" aria-label={`Mô phỏng của chủ đề ${topic.title}`}>
      <div className="topic-path-head">
        <p>
          Chủ đề <strong>{topic.title}</strong>
        </p>
        <button type="button" className="btn-primary" onClick={() => void practise(topic)}>
          Làm bài tập
        </button>
      </div>
      <ol>
        {steps.map((step, i) => (
          <li key={`${step.kind}-${step.id}`}>
            <Link
              to={stepUrl(topic.id, step)}
              aria-current={i === index ? 'step' : undefined}
              onClick={(event) => {
                if (onOpenExperiment && step.kind === 'experiment' && !event.ctrlKey && !event.metaKey) {
                  event.preventDefault();
                  onOpenExperiment(step.id);
                }
              }}
            >
              {i + 1}. {step.label}
            </Link>
          </li>
        ))}
      </ol>
      {index >= 0 && <p className="topic-path-goal">{steps[index].goal}</p>}
      {error && (
        <p className="topic-path-goal" role="alert">
          {error}
        </p>
      )}
    </nav>
  );
}
