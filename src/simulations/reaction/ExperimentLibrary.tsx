import { memo, useEffect, useState } from 'react';
import { AMOUNT_IDS, amountSpecOf } from './amount/amounts';
import { solvedOf, type SolvedGoals } from './amount/solvedGoals';
import { chaptersOf, chemicalsOf, EXPERIMENTS, type Experiment, type Grade } from './reactionData';

interface ExperimentLibraryProps {
  current: Experiment;
  /** Đang ở chế độ tự chọn lượng. */
  isAmount: boolean;
  seen: string[];
  solved: SolvedGoals;
  onSelect: (id: string, asAmount?: boolean) => void;
}

/** Ảnh chụp từ chính cảnh 3D. Thí nghiệm mới chưa có ảnh thì dùng màu của phản ứng. */
const PHOTOS = import.meta.glob<string>('./photos/*.webp', { query: '?url', import: 'default', eager: true });

const GRADES: Grade[] = [10, 11, 12];
const AMOUNT_CHAPTER = {
  chapter: 'Rót nhiều hay ít cho kết quả khác nhau',
  items: EXPERIMENTS.filter((item) => AMOUNT_IDS.includes(item.id)),
};

/** Bọc trong memo vì trang cha vẽ lại ở mỗi khung hình khi thí nghiệm chạy. */
export const ExperimentLibrary = memo(function ExperimentLibrary({
  current,
  isAmount,
  seen,
  solved,
  onSelect,
}: ExperimentLibraryProps) {
  const [tab, setTab] = useState<Grade | 'amount'>(isAmount ? 'amount' : current.grade);
  useEffect(() => setTab(isAmount ? 'amount' : current.grade), [current, isAmount]);
  const isAmountTab = tab === 'amount';

  function resultOf(item: Experiment, isSeen: boolean): string {
    if (isAmountTab) {
      return `Thử thách: ${solvedOf(solved, item.id).length}/${amountSpecOf(item.id)?.goals.length}`;
    }
    return isSeen ? item.title : 'Chưa khám phá';
  }

  return (
    <section id="library" className="lab-library" aria-labelledby="library-heading">
      <div className="lab-library-header">
        <h2 id="library-heading">Bộ sưu tập phản ứng</h2>
        <div className="lab-tabs" role="group" aria-label="Lọc thí nghiệm">
          {GRADES.map((item) => (
            <button key={item} type="button" aria-pressed={item === tab} onClick={() => setTab(item)}>
              Lớp {item}
            </button>
          ))}
          <button type="button" aria-pressed={isAmountTab} onClick={() => setTab('amount')}>
            Tự chọn lượng
          </button>
        </div>
      </div>
      {(isAmountTab ? [AMOUNT_CHAPTER] : chaptersOf(tab)).map(({ chapter, items }) => (
        <div key={chapter} className="lab-chapter">
          <h3>
            {chapter}
            {!isAmountTab && (
              <span>
                {items.filter((item) => seen.includes(item.id)).length}/{items.length}
              </span>
            )}
          </h3>
          <ul>
            {items.map((item) => {
              const { solution, additive } = chemicalsOf(item);
              const isSeen = seen.includes(item.id);
              const photo = PHOTOS[`./photos/${item.id}.webp`];
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    className="lab-card"
                    aria-current={item.id === current.id}
                    data-seen={isSeen}
                    onClick={() => onSelect(item.id, isAmountTab)}
                  >
                    <span className="lab-card-photo" style={{ backgroundColor: isSeen ? item.color ?? additive.color : undefined }}>
                      {photo && <img src={photo} alt="" loading="lazy" width={320} height={240} />}
                      {!isSeen && <span className="lab-card-mystery" aria-hidden="true">?</span>}
                    </span>
                    <span className="lab-card-text">
                      <strong>
                        {additive.formula} + {solution.formula}
                      </strong>
                      <span className="lab-card-result">{resultOf(item, isSeen)}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </section>
  );
});
