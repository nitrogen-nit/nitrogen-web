import { memo, useEffect, useState } from 'react';
import { chaptersOf, chemicalsOf, type Experiment, type Grade } from './reactionData';

interface ExperimentLibraryProps {
  current: Experiment;
  seen: string[];
  onSelect: (id: string) => void;
}

/** Ảnh chụp từ chính cảnh 3D. Thí nghiệm mới chưa có ảnh thì dùng màu của phản ứng. */
const PHOTOS = import.meta.glob<string>('./photos/*.webp', { query: '?url', import: 'default', eager: true });

const GRADES: Grade[] = [10, 11, 12];

/** Bọc trong memo vì trang cha vẽ lại ở mỗi khung hình khi thí nghiệm chạy. */
export const ExperimentLibrary = memo(function ExperimentLibrary({
  current,
  seen,
  onSelect,
}: ExperimentLibraryProps) {
  const [grade, setGrade] = useState<Grade>(current.grade);
  useEffect(() => setGrade(current.grade), [current]);

  return (
    <section id="library" className="lab-library" aria-labelledby="library-heading">
      <div className="lab-library-header">
        <h2 id="library-heading">Bộ sưu tập phản ứng</h2>
        <div className="lab-tabs" role="group" aria-label="Chọn lớp">
          {GRADES.map((item) => (
            <button key={item} type="button" aria-pressed={item === grade} onClick={() => setGrade(item)}>
              Lớp {item}
            </button>
          ))}
        </div>
      </div>
      {chaptersOf(grade).map(({ chapter, items }) => (
        <div key={chapter} className="lab-chapter">
          <h3>
            {chapter}
            <span>
              {items.filter((item) => seen.includes(item.id)).length}/{items.length}
            </span>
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
                    onClick={() => onSelect(item.id)}
                  >
                    <span className="lab-card-photo" style={{ backgroundColor: isSeen ? item.color ?? additive.color : undefined }}>
                      {photo && <img src={photo} alt="" loading="lazy" width={320} height={240} />}
                      {!isSeen && <span className="lab-card-mystery" aria-hidden="true">?</span>}
                    </span>
                    <span className="lab-card-text">
                      <strong>
                        {additive.formula} + {solution.formula}
                      </strong>
                      <span className="lab-card-result">{isSeen ? item.title : 'Chưa khám phá'}</span>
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
