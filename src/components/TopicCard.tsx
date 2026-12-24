import { Link } from 'react-router-dom';
import { pathOf, stepUrl } from '../data/topicPaths';
import type { PracticeTopic, TopicActionKind } from '../types/practice';
import { TopicIllustration } from './ChemistryGraphics';

interface TopicCardProps {
  topic: PracticeTopic;
  actionKind: TopicActionKind;
  isBusy: boolean;
  onAction: (topic: PracticeTopic) => void;
}

export function TopicCard({
  topic,
  actionKind,
  isBusy,
  onAction,
}: TopicCardProps) {
  const isContinue = actionKind === 'continue';
  const [firstStep] = pathOf(topic.id);
  const actionLabel = isBusy
    ? 'Đang mở…'
    : isContinue
      ? 'Tiếp tục →'
      : 'Bắt đầu →';

  return (
    <article
      className={`topic-cell${isContinue ? ' topic-cell-active' : ''}`}
      data-accent={topic.illustration}
    >
      <div className="topic-visual">
        <TopicIllustration kind={topic.illustration} />
      </div>

      <div className="topic-content">
        <h3 className="topic-title">{topic.title}</h3>
        <p className="topic-meta">
          {typeof topic.questionCount === 'number'
            ? `${topic.questionCount} câu hỏi`
            : topic.formatLabel}
        </p>

        <div className="topic-actions">
          <button
            type="button"
            className={`topic-action-btn${isContinue ? ' topic-action-btn-continue' : ''}`}
            disabled={isBusy}
            onClick={() => onAction(topic)}
          >
            {actionLabel}
          </button>
          {isContinue && <span className="topic-status-note">Đang làm</span>}
        </div>
        {firstStep && (
          <Link className="topic-path-link" to={stepUrl(topic.id, firstStep)}>
            Xem mô phỏng
          </Link>
        )}
      </div>
    </article>
  );
}

