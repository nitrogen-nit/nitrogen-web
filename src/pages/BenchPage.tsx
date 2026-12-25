import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MainLayout } from '../components/MainLayout';
import { PourSpot } from '../simulations/reaction/amount/PourSpot';
import { BenchPanel } from '../simulations/reaction/bench/BenchPanel';
import { describe } from '../simulations/reaction/bench/cup';
import { MISSIONS } from '../simulations/reaction/bench/missions';
import { RULES } from '../simulations/reaction/bench/rules';
import { ReagentShelf } from '../simulations/reaction/bench/ReagentShelf';
import type { Reagent } from '../simulations/reaction/bench/shelf';
import { poseOf, useBench } from '../simulations/reaction/bench/useBench';
import { LabModes } from '../simulations/reaction/LabModes';
import { LabSound } from '../simulations/reaction/labSound';
import { LabStageView } from '../simulations/reaction/LabStageView';
import type { Performance } from '../simulations/reaction/professor';
import { EXPERIMENTS } from '../simulations/reaction/reactionData';
import type { LabStage } from '../simulations/reaction/stage/labStage';
import '../styles/lab.css';

const MUTE_KEY = 'nitrogen.lab.muted.v1';
/** Cảnh 3D cần một thí nghiệm làm nền; loại kết tủa không có hiệu ứng riêng nào. */
const BACKDROP = EXPERIMENTS.find((item) => item.effect === 'precipitate') ?? EXPERIMENTS[0];

const LINES = {
  empty: { line: 'Kệ hóa chất là của em đấy. Lấy lọ nào cũng được!', mood: 'sly' },
  one: { line: 'Giờ thêm chất thứ hai xem nào!', mood: 'curious' },
  nothing: { line: 'Im re. Hai chất này không ưa nhau rồi.', mood: 'puzzled' },
  gas: { line: 'Sủi bọt rồi kìa! Tuyệt!', mood: 'amazed' },
  solid: { line: 'Có chất rắn mới! Em thấy màu gì?', mood: 'amazed' },
  change: { line: 'Ồ! Có gì đó vừa đổi khác!', mood: 'curious' },
  mission: { line: 'Xong một nhiệm vụ! Em giỏi hơn ta tưởng!', mood: 'proud' },
} satisfies Record<string, Performance>;

export function BenchPage() {
  const bench = useBench();
  const { cup, reagent, isPouring, book, pour, add, take, empty } = bench;
  const stageRef = useRef<LabStage | null>(null);
  const soundRef = useRef<LabSound | null>(null);
  const [isMuted, setIsMuted] = useState(() => localStorage.getItem(MUTE_KEY) === '1');
  /** Các chất đã cho vào cốc này. */
  const [used, setUsed] = useState<string[]>([]);
  /** Phản ứng mới nhất lúc vừa xong một nhiệm vụ; có phản ứng khác thì thôi khen. */
  const [praised, setPraised] = useState<string | null>(null);
  const latest = cup.history.at(-1);

  const spoken: Performance = latest && latest.equation === praised ? LINES.mission
    : latest ? latest.outputs.some((term) => term.formula.endsWith('↑')) ? LINES.gas
      : latest.equation.includes('↓') ? LINES.solid : LINES.change
      : used.length === 0 ? LINES.empty : used.length === 1 ? LINES.one : LINES.nothing;

  useEffect(() => {
    document.title = 'Nitrogen · Tự pha chế';
    const sound = new LabSound();
    soundRef.current = sound;
    return () => sound.dispose();
  }, []);

  useEffect(() => soundRef.current?.mime(spoken.line), [spoken.line]);

  const missionCountRef = useRef(book.missions.length);
  const latestEquation = latest?.equation ?? null;
  useEffect(() => {
    if (book.missions.length > missionCountRef.current) {
      missionCountRef.current = book.missions.length;
      setPraised(latestEquation);
    }
  }, [book.missions.length, latestEquation]);

  const reactionCount = cup.history.length;
  const fizzes = latest?.equation.includes('↑') ?? false;
  useEffect(() => {
    if (reactionCount > 0 && !isMuted) {
      soundRef.current?.play(fizzes ? 'fizz' : 'chime');
    }
  }, [reactionCount, fizzes, isMuted]);

  function use() {
    setUsed((current) => (current.includes(reagent.id) ? current : [...current, reagent.id]));
    if (!isMuted) {
      soundRef.current?.unlock();
      soundRef.current?.play(reagent.kind === 'gas' ? 'fizz' : reagent.kind === 'piece' ? 'plop' : 'pour');
    }
  }

  function handlePour(next: boolean) {
    if (next) {
      use();
    } else if (isPouring) {
      soundRef.current?.silence();
    }
    pour(next);
  }

  function handleAdd(amount: number) {
    if (!bench.isFull) {
      use();
      add(amount);
    }
  }

  const handleTake = useCallback((next: Reagent) => take(next), [take]);

  function handleEmpty() {
    soundRef.current?.silence();
    setUsed([]);
    setPraised(null);
    empty();
  }

  function toggleMute() {
    const next = !isMuted;
    setIsMuted(next);
    if (next) {
      soundRef.current?.silence();
    }
    try {
      localStorage.setItem(MUTE_KEY, next ? '1' : '0');
    } catch {
      // Không lưu được thì lần sau hỏi lại từ đầu.
    }
  }

  const voiceLevel = useCallback(() => soundRef.current?.voiceLevel() ?? 0, []);
  const story = useMemo(() => [...cup.history].reverse(), [cup.history]);

  return (
    <MainLayout>
      <LabModes />
      <div className="lab-header">
        <h1 className="page-title">Tự pha chế</h1>
        <p className="lab-lesson">Chọn một lọ, rót bao nhiêu tùy em, rồi thêm lọ khác.</p>
      </div>

      <div className="lab-stage bench-stage">
        <LabStageView
          experiment={BACKDROP}
          progress={0}
          mood={spoken.mood}
          line={spoken.line}
          voiceLevel={voiceLevel}
          stageRef={stageRef}
          amount={poseOf(bench)}
          label={`Cốc tự pha chế, nhà bác học đang cầm ${reagent.name}.`}
        >
          <PourSpot
            key={reagent.id}
            kind={reagent.kind}
            isPouring={isPouring}
            showsHint={used.length === 0}
            stageRef={stageRef}
            onPour={handlePour}
            onAdd={handleAdd}
          />
          <div className="lab-panel">
            <BenchPanel bench={bench} onPour={handlePour} onAdd={handleAdd} />
          </div>
        </LabStageView>
        <ReagentShelf current={reagent} onTake={handleTake} />
        <div className="lab-bar">
          <button type="button" className="btn-secondary" disabled={used.length === 0} onClick={handleEmpty}>
            Cốc mới
          </button>
          <div className="lab-tools">
            <button type="button" aria-pressed={!isMuted} onClick={toggleMute}>
              Âm thanh: {isMuted ? 'tắt' : 'bật'}
            </button>
            <button type="button" onClick={() => stageRef.current?.resetView()}>
              Đặt lại góc nhìn
            </button>
          </div>
        </div>
      </div>

      <div className="bench-notes">
        <section aria-labelledby="story-heading" aria-live="polite">
          <h2 id="story-heading">Chuyện gì đang xảy ra?</h2>
          {story.length === 0 ? (
            <p className="bench-empty">
              {used.length < 2
                ? 'Phản ứng trong cốc sẽ được ghi ở đây.'
                : 'Chưa có phản ứng nào: các chất trong cốc không tạo ra kết tủa, khí hay nước với nhau.'}
            </p>
          ) : (
            <ol className="bench-story">
              {story.map((rule) => (
                <li key={rule.equation}>
                  <strong>{rule.equation}</strong>
                  <p>{describe(rule)}{rule.note && ` ${rule.note}`}</p>
                </li>
              ))}
            </ol>
          )}
        </section>
        <section aria-labelledby="mission-heading">
          <h2 id="mission-heading">
            Nhiệm vụ <span>{book.missions.length}/{MISSIONS.length}</span>
          </h2>
          <ul className="bench-missions">
            {MISSIONS.map((mission) => {
              const isDone = book.missions.includes(mission.id);
              return (
                <li key={mission.id} data-done={isDone}>
                  <span aria-hidden="true">{isDone ? '✓' : '○'}</span>
                  <details>
                    <summary>
                      {mission.text}
                      {isDone && <span className="sr-only"> (đã xong)</span>}
                    </summary>
                    <p>{mission.hint}</p>
                  </details>
                </li>
              );
            })}
          </ul>
          <p className="bench-found">
            Đã tự tìm ra {book.equations.length}/{RULES.length} phản ứng.
          </p>
        </section>
      </div>

      <p className="lab-note">
        Mô phỏng coi mỗi phản ứng chạy tới khi hết chất, và phương trình viết dạng ion rút gọn. pH chỉ là giá trị gần đúng.
        Đừng tự trộn hóa chất ngoài đời khi không có giáo viên.
      </p>
    </MainLayout>
  );
}
