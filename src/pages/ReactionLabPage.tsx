import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { MainLayout } from '../components/MainLayout';
import { TopicPath } from '../components/TopicPath';
import { pathOf, stepUrl } from '../data/topicPaths';
import { AmountGoals } from '../simulations/reaction/amount/AmountGoals';
import { AmountPanel } from '../simulations/reaction/amount/AmountPanel';
import { AMOUNT_IDS, amountSpecOf } from '../simulations/reaction/amount/amounts';
import { PourSpot } from '../simulations/reaction/amount/PourSpot';
import { useAmountLab } from '../simulations/reaction/amount/useAmountLab';
import { ExperimentLibrary } from '../simulations/reaction/ExperimentLibrary';
import { HandsOn } from '../simulations/reaction/HandsOn';
import { LabModes } from '../simulations/reaction/LabModes';
import { LabStageView } from '../simulations/reaction/LabStageView';
import { ParticleView } from '../simulations/reaction/ParticleView';
import { loadLabProgress, rankFor, recordResult } from '../simulations/reaction/labProgress';
import { cuesFor, LabSound, VOICE_ENABLED } from '../simulations/reaction/labSound';
import { performanceAt } from '../simulations/reaction/professor';
import {
  chemicalsOf,
  elementsOf,
  EXPERIMENTS,
  findExperiment,
  guessesFor,
  type Experiment,
} from '../simulations/reaction/reactionData';
import type { LabStage } from '../simulations/reaction/stage/labStage';
import {
  ADD_END,
  BLAST_AT,
  buildScene,
  DURATION_MS,
  sampleBeaker,
  sampleFlashes,
  sampleParticles,
} from '../simulations/reaction/reactionEngine';
import '../styles/lab.css';

const PARTICLE_BACKGROUND = '#CFE3F0';
const MUTE_KEY = 'nitrogen.lab.muted.v1';

/** Chiếu chậm quanh khoảnh khắc bùng nổ để kịp nhìn. */
function playbackSpeed(experiment: Experiment, progress: number): number {
  const blastAt = BLAST_AT[experiment.effect];
  return blastAt !== undefined && progress > blastAt - 0.015 && progress < blastAt + 0.07 ? 0.38 : 1;
}

const CONFETTI = Array.from({ length: 26 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  animationDelay: `${(i % 7) * 60}ms`,
  backgroundColor: ['#F2B705', '#2C78B8', '#D9486E', '#2F8F6B', '#8250C4'][i % 5],
  '--rise': `${-90 - ((i * 53) % 190)}px`,
  '--drift': `${((i * 29) % 90) - 45}px`,
}) as CSSProperties);

function Confetti() {
  return (
    <div className="lab-confetti" aria-hidden="true">
      {CONFETTI.map((style, i) => (
        <span key={i} style={style} />
      ))}
    </div>
  );
}

export function ReactionLabPage() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  // State giữ lựa chọn để giao diện đổi ngay; URL chỉ đi theo để chia sẻ được link.
  const [experiment, setExperiment] = useState(
    () => findExperiment(params.get('exp')) ?? findExperiment('h2o2-mno2') ?? EXPERIMENTS[0],
  );
  const { solution, additive } = chemicalsOf(experiment);

  // Đang học theo chuỗi của một chủ đề; chọn thí nghiệm ngoài chuỗi thì coi như rời chuỗi.
  const topicParam = params.get('topic');
  const path = pathOf(topicParam);
  const pathIndex = path.findIndex((step) => step.kind === 'experiment' && step.id === experiment.id);
  const topicId = pathIndex >= 0 ? topicParam : null;

  /** Chế độ tự chọn lượng, chỉ có ở những thí nghiệm mà lượng làm đổi kết quả. */
  const [wantsAmount, setWantsAmount] = useState(params.get('mode') === 'amount');
  const canChooseAmount = amountSpecOf(experiment.id) !== undefined;
  const isAmount = wantsAmount && canChooseAmount;
  const amountLab = useAmountLab(experiment, isAmount);

  const [progress, setProgress] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [guess, setGuess] = useState<string | null>(null);
  /** Học sinh đã đoán (hoặc bỏ qua) và bắt đầu làm. */
  const [isReady, setIsReady] = useState(false);
  /** Nhờ bác học làm hộ thay vì tự kéo. */
  const [isHelped, setIsHelped] = useState(false);
  const stageRef = useRef<LabStage | null>(null);
  const [record, setRecord] = useState(loadLabProgress);
  const [isMuted, setIsMuted] = useState(() => localStorage.getItem(MUTE_KEY) === '1');
  const soundRef = useRef<LabSound | null>(null);
  const lastProgressRef = useRef(0);
  const topRef = useRef<HTMLDivElement>(null);
  const isDone = progress >= 1;
  const { line, mood } = isAmount ? amountLab.performance : performanceAt(experiment, progress, guess, isReady);

  useEffect(() => {
    document.title = `Nitrogen · ${additive.formula} + ${solution.formula}`;
  }, [additive, solution]);

  useEffect(() => {
    const sound = new LabSound();
    soundRef.current = sound;
    return () => sound.dispose();
  }, []);

  useEffect(() => {
    if (!isPlaying) {
      return;
    }
    let frameId = 0;
    let last = performance.now();
    function tick(now: number) {
      // Giới hạn bước nhảy khi quay lại từ một tab khác.
      const delta = Math.min(100, Math.max(0, now - last));
      last = now;
      setProgress((value) =>
        Math.min(1, value + (delta / DURATION_MS) * playbackSpeed(experiment, value)),
      );
      frameId = requestAnimationFrame(tick);
    }
    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [isPlaying, experiment]);

  // Phát tiếng khi tiến trình vừa đi qua mốc của nó.
  useEffect(() => {
    const previous = lastProgressRef.current;
    lastProgressRef.current = progress;
    if (!isPlaying || isMuted) {
      return;
    }
    for (const { at, cue } of cuesFor(experiment)) {
      if (previous < at && progress >= at) {
        soundRef.current?.play(cue);
      }
    }
  }, [progress, isPlaying, isMuted, experiment]);

  // Nói mỗi khi sang câu mới; đang tua thì im lặng.
  const isVoiced = VOICE_ENABLED && !isMuted;
  const canTalkRef = useRef(false);
  canTalkRef.current = isPlaying ? progress > 0 : isDone || progress === 0;
  useEffect(() => {
    const sound = soundRef.current;
    if (!canTalkRef.current) {
      sound?.hush();
    } else if (isVoiced) {
      void sound?.speak(line);
    } else {
      sound?.mime(line);
    }
  }, [line, experiment, isVoiced]);

  const voiceLevel = useCallback(() => soundRef.current?.voiceLevel() ?? 0, []);

  useEffect(() => {
    if (isDone) {
      setIsPlaying(false);
      setRecord((current) => recordResult(current, experiment.id, guess === experiment.title));
    }
  }, [isDone, experiment, guess]);

  const scene = useMemo(() => buildScene(experiment), [experiment]);
  const elements = useMemo(() => elementsOf(experiment), [experiment]);
  const guesses = useMemo(() => guessesFor(experiment), [experiment]);

  const select = useCallback(
    (id: string, asAmount = false) => {
      const next = findExperiment(id);
      if (!next) {
        return;
      }
      soundRef.current?.silence();
      if (!isMuted) {
        soundRef.current?.unlock();
      }
      setExperiment(next);
      setWantsAmount(asAmount);
      setProgress(0);
      setIsPlaying(false);
      setGuess(null);
      setIsReady(false);
      setIsHelped(false);
      const staysInPath = pathOf(topicParam).some((step) => step.kind === 'experiment' && step.id === id);
      setParams(
        {
          exp: id,
          ...(topicParam && staysInPath ? { topic: topicParam } : {}),
          ...(asAmount ? { mode: 'amount' } : {}),
        },
        { replace: true },
      );
      topRef.current?.scrollIntoView({ block: 'start' });
    },
    [setParams, isMuted, topicParam],
  );

  function pourAmount(isPouring: boolean) {
    if (isPouring && !isMuted) {
      soundRef.current?.unlock();
      soundRef.current?.play(additive.form === 'gas' ? 'fizz' : 'pour');
    } else if (!isPouring && amountLab.isPouring) {
      // Buông tay là tắt tiếng ngay; âm thanh mở lại ở lần rót sau.
      soundRef.current?.silence();
    }
    amountLab.pour(isPouring);
  }

  function addAmount(amount: number) {
    if (!isMuted) {
      soundRef.current?.unlock();
      if (amountLab.spec?.add.kind === 'piece') {
        soundRef.current?.play('plop');
      }
    }
    amountLab.add(amount);
  }

  function submitAmount() {
    if (amountLab.submit() === 'right' && !isMuted) {
      soundRef.current?.unlock();
      soundRef.current?.play('chime');
    }
  }

  function openNextAmount() {
    const index = AMOUNT_IDS.indexOf(experiment.id);
    select(AMOUNT_IDS[(index + 1) % AMOUNT_IDS.length], true);
  }

  function step(offset: number) {
    const index = EXPERIMENTS.indexOf(experiment);
    select(EXPERIMENTS[(index + offset + EXPERIMENTS.length) % EXPERIMENTS.length].id);
  }

  const nextInPath = topicId ? path[pathIndex + 1] : undefined;

  function goNext() {
    if (!topicId || !nextInPath) {
      step(1);
    } else if (nextInPath.kind === 'experiment') {
      select(nextInPath.id);
    } else {
      navigate(stepUrl(topicId, nextInPath));
    }
  }

  function selectRandom() {
    const fresh = EXPERIMENTS.filter((item) => item !== experiment && !record.seen.includes(item.id));
    const pool = fresh.length > 0 ? fresh : EXPERIMENTS.filter((item) => item !== experiment);
    select(pool[Math.floor(Math.random() * pool.length)].id);
  }

  function start() {
    if (!isMuted) {
      soundRef.current?.unlock();
    }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setProgress(1);
      return;
    }
    if (isDone) {
      setIsHelped(true);
      setProgress(0);
    }
    setIsPlaying(true);
  }

  function handlePlay() {
    if (isPlaying) {
      setIsPlaying(false);
      soundRef.current?.pause();
      return;
    }
    start();
  }

  function handleGuess(option: string | null) {
    if (!isMuted) {
      soundRef.current?.unlock();
    }
    setGuess(option);
    setIsReady(true);
  }

  function askForHelp() {
    setIsHelped(true);
    start();
  }

  function redo() {
    soundRef.current?.pause();
    setIsPlaying(false);
    setIsHelped(false);
    setProgress(0);
  }

  const handleDrag = useCallback((value: number) => setProgress(value), []);

  function handlePour(isPouring: boolean) {
    if (isPouring && !isMuted) {
      soundRef.current?.unlock();
    }
    setIsPlaying(isPouring);
  }

  function toggleMute() {
    const next = !isMuted;
    setIsMuted(next);
    if (next) {
      soundRef.current?.silence();
    } else {
      soundRef.current?.unlock();
    }
    try {
      localStorage.setItem(MUTE_KEY, next ? '1' : '0');
    } catch {
      // Không lưu được thì lần sau hỏi lại từ đầu.
    }
  }

  function speakLine() {
    soundRef.current?.unlock();
    if (isMuted) {
      toggleMute();
    } else {
      void soundRef.current?.speak(line);
    }
  }

  const beaker = sampleBeaker(experiment, progress);
  const rank = rankFor(record.seen.length);
  const isAdding = isReady && !isHelped && progress < ADD_END;
  const phase = !isReady ? 0 : isAdding ? 1 : isDone ? 3 : 2;

  return (
    <MainLayout>
      <div ref={topRef}>
        <LabModes />
        <TopicPath topicId={topicId} current={{ kind: 'experiment', id: experiment.id }} onOpenExperiment={select} />
      </div>
      <div className="lab-header">
        <div>
          <p className="lab-lesson">
            Lớp {experiment.grade}, {experiment.chapter}
          </p>
          <h1 className="page-title">
            {additive.formula} + {solution.formula}
          </h1>
        </div>
        {canChooseAmount && (
          <div className="lab-tabs" role="group" aria-label="Cách làm thí nghiệm">
            <button type="button" aria-pressed={!isAmount} onClick={() => isAmount && select(experiment.id)}>
              Làm theo bước
            </button>
            <button type="button" aria-pressed={isAmount} onClick={() => !isAmount && select(experiment.id, true)}>
              Tự chọn lượng
            </button>
          </div>
        )}
        {!topicId && (
          <div className="lab-nav">
            <button type="button" className="btn-secondary" onClick={() => step(-1)}>
              Trước
            </button>
            <button type="button" className="btn-secondary" onClick={() => step(1)}>
              Tiếp
            </button>
            <button type="button" className="btn-secondary" onClick={selectRandom}>
              Ngẫu nhiên
            </button>
          </div>
        )}
      </div>

      <div className="lab-stage">
        <LabStageView
          experiment={experiment}
          progress={progress}
          mood={mood}
          voiceLevel={voiceLevel}
          line={line}
          onSpeak={VOICE_ENABLED ? speakLine : undefined}
          stageRef={stageRef}
          amount={amountLab.pose}
          label={`Nhà bác học cho ${additive.formula} vào ${solution.formula}. ${isDone ? experiment.observation : ''}`}
        >
          {isAmount && amountLab.spec && (
            <>
              <PourSpot
                key={experiment.id}
                kind={amountLab.spec.add.kind}
                isPouring={amountLab.isPouring}
                showsHint={amountLab.explored === 0}
                stageRef={stageRef}
                onPour={pourAmount}
                onAdd={addAmount}
              />
              <div className="lab-panel">
                {amountLab.verdict === 'right' && <Confetti />}
                <AmountPanel lab={amountLab} onPour={pourAmount} onAdd={addAmount} />
              </div>
            </>
          )}
          {!isAmount && isAdding && (
            <HandsOn
              key={experiment.id}
              form={additive.form}
              progress={progress}
              stageRef={stageRef}
              onDrag={handleDrag}
              onPour={handlePour}
            />
          )}
          {!isAmount && (
            <div className="lab-panel">
              {phase === 0 && (
                <div className="lab-quiz">
                  <h2>Chuyện gì sẽ xảy ra?</h2>
                  {guesses.map((option) => (
                    <button key={option} type="button" className="lab-guess" onClick={() => handleGuess(option)}>
                      {option}
                    </button>
                  ))}
                  <button type="button" className="lab-skip" onClick={() => handleGuess(null)}>
                    Bỏ qua, làm luôn
                  </button>
                </div>
              )}
              {(phase === 1 || phase === 2) && (
                <figure className="lab-view">
                  <figcaption>
                    Phóng to các hạt
                    {experiment.effect === 'heat' && (
                      <span className="lab-temperature">{Math.round(beaker.temperature)} °C</span>
                    )}
                  </figcaption>
                  <ParticleView
                    particles={sampleParticles(scene, progress)}
                    flashes={sampleFlashes(scene, progress)}
                    flashColor={experiment.effect === 'flame' ? experiment.flame : undefined}
                    liquidColor={PARTICLE_BACKGROUND}
                    label={`Mô hình hạt của ${solution.formula} và ${additive.formula}`}
                  />
                </figure>
              )}
              {phase === 3 && (
                <div className="lab-verdict" data-result={guess === null ? 'none' : guess === experiment.title ? 'right' : 'wrong'}>
                  {guess === experiment.title && <Confetti />}
                  {guess !== null && (
                    <p className="lab-verdict-label">
                      {guess === experiment.title ? 'Bạn đoán đúng!' : `Bạn đoán: ${guess}`}
                    </p>
                  )}
                  <h2>{experiment.title}</h2>
                  {experiment.equation && <p className="lab-verdict-equation">{experiment.equation}</p>}
                  {(!topicId || nextInPath) && (
                    <button type="button" className="btn-primary" onClick={goNext}>
                      {nextInPath ? `Bước tiếp: ${nextInPath.label}` : 'Thí nghiệm tiếp theo'}
                    </button>
                  )}
                  {topicId && !nextInPath && (
                    <p className="lab-path-done">Hết chuỗi mô phỏng. Bấm “Làm bài tập” ở đầu trang để tự kiểm tra.</p>
                  )}
                  <button type="button" className="btn-secondary" onClick={redo}>
                    Tự tay làm lại
                  </button>
                  {canChooseAmount && (
                    <button type="button" className="btn-secondary" onClick={() => select(experiment.id, true)}>
                      Đổi lượng xem sao
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </LabStageView>

        {isAmount && <AmountGoals lab={amountLab} onSubmit={submitAmount} onNextExperiment={openNextAmount} />}

        <div className="lab-bar">
          {isAmount ? (
            <button type="button" className="btn-secondary" disabled={amountLab.added === 0} onClick={amountLab.newCup}>
              Cốc mới
            </button>
          ) : (
            <ol className="lab-steps">
              {['Đoán', 'Tự tay làm', 'Quan sát'].map((name, i) => (
                <li key={name} aria-current={i === Math.min(phase, 2) ? 'step' : undefined} data-done={i < phase}>
                  {name}
                </li>
              ))}
            </ol>
          )}
          {!isAmount && phase >= 2 && (
            <>
              <button type="button" className="btn-secondary" onClick={handlePlay}>
                {isPlaying ? 'Tạm dừng' : isDone ? 'Xem lại' : 'Tiếp tục'}
              </button>
              <label className="lab-scrub">
                <span>Tua</span>
                <input
                  type="range"
                  min={0}
                  max={100}
                  step={0.5}
                  value={progress * 100}
                  aria-valuetext={`${Math.round(progress * 100)}%`}
                  onChange={(event) => {
                    setIsPlaying(false);
                    // Tua về đầu thì vẫn ở chế độ xem, không bắt kéo lại.
                    setIsHelped(true);
                    soundRef.current?.pause();
                    setProgress(Number(event.target.value) / 100);
                  }}
                />
              </label>
            </>
          )}
          {!isAmount && phase === 1 && (
            <button type="button" className="lab-skip" onClick={askForHelp}>
              Nhờ bác học làm giúp
            </button>
          )}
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

      <section className="lab-result" aria-label="Kết quả" aria-live="polite">
        {isAmount && amountLab.spec ? (
          amountLab.moment ? (
            <>
              <h2>Chuyện gì đang xảy ra?</h2>
              <p>{amountLab.moment.note}</p>
              <dl className="lab-equations">
                {amountLab.spec.stages.map((equation, i) => (
                  (amountLab.outcome?.extents[i] ?? 0) > 1e-6 && (
                    <div key={equation}>
                      <dt>{i === 0 ? 'Phản ứng xảy ra' : 'Khi chất cho thêm còn dư'}</dt>
                      <dd>{equation}</dd>
                    </div>
                  )
                ))}
              </dl>
            </>
          ) : (
            <p className="lab-result-empty">Cho hóa chất vào cốc, lời giải thích sẽ đổi theo lượng em chọn.</p>
          )
        ) : isDone ? (
          <>
            <h2>{experiment.title}</h2>
            <p>{experiment.observation}</p>
            {experiment.equation && (
              <dl className="lab-equations">
                <div>
                  <dt>{experiment.secondaryLabel && !experiment.secondary ? experiment.secondaryLabel : 'Phương trình hóa học'}</dt>
                  <dd>{experiment.equation}</dd>
                </div>
                {experiment.secondary && (
                  <div>
                    <dt>{experiment.secondaryLabel ?? 'Phương trình ion rút gọn'}</dt>
                    <dd>{experiment.secondary}</dd>
                  </div>
                )}
              </dl>
            )}
            <p>{experiment.explanation}</p>
            {experiment.safety && (
              <p className="lab-safety">
                <strong>An toàn:</strong> {experiment.safety}
              </p>
            )}
            <p className="lab-elements">
              Các nguyên tố tham gia:{' '}
              {elements.map((symbol) => (
                <Link key={symbol} to={`/elements?e=${symbol}`}>
                  {symbol}
                </Link>
              ))}
            </p>
          </>
        ) : (
          <p className="lab-result-empty">Phương trình và lời giải thích hiện ở đây khi thí nghiệm chạy xong.</p>
        )}
      </section>

      <section className="lab-record" aria-label="Sổ khám phá">
        <p>
          <strong>{rank.title}</strong>
          {rank.next && `. Còn ${rank.next.from - record.seen.length} thí nghiệm nữa để thành ${rank.next.title}.`}
        </p>
        <progress value={record.seen.length} max={EXPERIMENTS.length} aria-label="Số thí nghiệm đã khám phá" />
        <p>
          Đã khám phá {record.seen.length}/{EXPERIMENTS.length}, đoán đúng ngay lần đầu {record.correct.length}
        </p>
      </section>

      <ExperimentLibrary
        current={experiment}
        isAmount={isAmount}
        seen={record.seen}
        solved={amountLab.allSolved}
        onSelect={select}
      />

      <p className="lab-note">
        Mô hình minh họa: kích thước, số lượng hạt và tốc độ không theo tỉ lệ thật, các phân tử nước của
        dung môi thường được lược bỏ.
        {VOICE_ENABLED && (
          <>
            {' '}
            Giọng nói tạo bằng máy từ bộ dữ liệu{' '}
            <a href="https://ieee-dataport.org/documents/vais-1000-vietnamese-speech-synthesis-corpus">VAIS-1000</a>{' '}
            (CC BY 4.0), đã chỉnh cao độ.
          </>
        )}
      </p>
    </MainLayout>
  );
}
