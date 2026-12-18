import {
  formatTopicMeta,
  type ActiveBannerState,
} from '../services/practiceSelectors';
import type { PracticeTopic } from '../types/practice';
import { ActiveMoleculeGraphic } from './ChemistryGraphics';

interface ContinuePracticeCardProps {
  bannerState: ActiveBannerState;
  busyTopicId: string | null;
  onTopicAction: (topic: PracticeTopic) => void;
  onRetry: () => void;
}

export function ContinuePracticeCard({
  bannerState,
  busyTopicId,
  onTopicAction,
  onRetry,
}: ContinuePracticeCardProps) {
  if (bannerState.kind === 'loading') {
    return (
      <section className="active-band" aria-busy="true" aria-label="Đang tải bài đang làm">
        <div className="active-band-body">
          <p className="active-band-status">Đang tải…</p>
          <div className="skeleton-line skeleton-line-wide" />
          <div className="skeleton-line skeleton-line-short" />
        </div>
      </section>
    );
  }

  if (bannerState.kind === 'error') {
    return (
      <section className="active-band active-band-error" role="alert">
        <div className="active-band-body">
          <p className="active-band-status">Không tải được bài đang làm</p>
          <p className="active-band-meta">{bannerState.message}</p>
          <button type="button" className="btn-secondary" onClick={onRetry}>
            Thử lại
          </button>
        </div>
      </section>
    );
  }

  if (bannerState.kind === 'empty-topics') {
    return (
      <section className="active-band active-band-muted" aria-label="Trạng thái luyện tập">
        <div className="active-band-body">
          <h2 className="active-band-title">Chưa có bài luyện tập cho khối lớp này</h2>
          <p className="active-band-meta" style={{ marginBottom: 0 }}>
            Nội dung luyện tập sẽ xuất hiện tại đây khi có chủ đề khả dụng.
          </p>
        </div>
      </section>
    );
  }

  const isInProgress = bannerState.kind === 'in-progress';
  const { topic } = bannerState;
  const isBusy = busyTopicId === topic.id;
  const statusText = isInProgress ? 'Đang làm' : 'Bài luyện tập đầu tiên';
  const buttonText = isBusy
    ? 'Đang mở…'
    : isInProgress
      ? 'Tiếp tục →'
      : 'Bắt đầu →';

  return (
    <section className="active-band" aria-label={statusText}>
      <div className="active-band-body">
        <p className="active-band-status">{statusText}</p>
        <h2 className="active-band-title">{topic.title}</h2>
        <p className="active-band-meta">{formatTopicMeta(topic)}</p>
        <button
          type="button"
          className="btn-primary"
          disabled={isBusy}
          onClick={() => onTopicAction(topic)}
        >
          {buttonText}
        </button>
      </div>

      <div className="active-band-visual">
        <ActiveMoleculeGraphic />
      </div>
    </section>
  );
}

