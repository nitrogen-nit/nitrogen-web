import { Link } from 'react-router-dom';
import { useState, type RefObject } from 'react';
import { MoleculeCanvas, type CanvasIntroMode } from './MoleculeCanvas';
import {
  MOLECULE_ORDER,
  MOLECULES,
  type IntroTimelinePhase,
  type MoleculeId,
} from './moleculeMath';

interface MoleculeLessonProps {
  introPhase: IntroTimelinePhase;
  stageRef: RefObject<HTMLDivElement | null>;
  onJumpToPractice: () => void;
}

function resolveCanvasIntroMode(phase: IntroTimelinePhase): CanvasIntroMode {
  if (phase === 'logo-reveal' || phase === 'logo-fly') {
    return 'hidden';
  }
  if (phase === 'molecule-showcase') {
    return 'showcase';
  }
  if (phase === 'transfer') {
    return 'docking';
  }
  return 'done';
}

export function MoleculeLesson({
  introPhase,
  stageRef,
  onJumpToPractice,
}: MoleculeLessonProps) {
  const [moleculeId, setMoleculeId] = useState<MoleculeId>('nh3');
  const [showExplanation, setShowExplanation] = useState(false);
  const [hasManualRotation, setHasManualRotation] = useState(false);
  const [resetCounter, setResetCounter] = useState(0);

  const molecule = MOLECULES[moleculeId];
  const isIntroActive = introPhase !== 'done';
  const hideHeroCopy =
    introPhase === 'logo-reveal' ||
    introPhase === 'logo-fly' ||
    introPhase === 'molecule-showcase';

  const canvasIntroMode = resolveCanvasIntroMode(introPhase);

  function handleSelectMolecule(nextId: MoleculeId) {
    setMoleculeId(nextId);
    setShowExplanation(false);
    setHasManualRotation(false);
  }

  function handleToggleExplanation() {
    setShowExplanation((prev) => !prev);
  }

  function handleResetView() {
    setHasManualRotation(false);
    setResetCounter((count) => count + 1);
  }

  function renderHighlightedSegment(text: string) {
    const token = molecule.headingHighlight;
    const idx = text.indexOf(token);
    if (idx === -1) {
      return text;
    }
    const before = text.slice(0, idx);
    const match = text.slice(idx, idx + token.length);
    const after = text.slice(idx + token.length);
    return (
      <>
        {before}
        <span
          className="landing-h1-accent"
          style={{ color: molecule.headingHighlightColor }}
        >
          {match}
        </span>
        {after}
      </>
    );
  }

  function renderHeading() {
    if (molecule.headingBreakAfter) {
      const idx = molecule.heading.indexOf(molecule.headingBreakAfter);
      if (idx !== -1) {
        const splitAt = idx + molecule.headingBreakAfter.length;
        const firstPart = molecule.heading.slice(0, splitAt);
        const secondPart = molecule.heading.slice(splitAt).trimStart();
        return (
          <>
            <span className="landing-h1-line">
              {renderHighlightedSegment(firstPart)}
            </span>{' '}
            <br className="landing-title-break" />
            <span className="landing-h1-line">
              {renderHighlightedSegment(secondPart)}
            </span>
          </>
        );
      }
    }
    return renderHighlightedSegment(molecule.heading);
  }

  return (
    <section
      id="molecules"
      className="landing-section landing-hero"
      aria-labelledby="molecule-heading"
    >
      <div className="landing-container landing-hero-grid">
        <div
          className={`landing-hero-copy landing-reveal-item landing-reveal-delay-1${hideHeroCopy ? ' landing-reveal-hidden' : ''}`}
        >
          <h1 id="molecule-heading" className="landing-h1">
            {renderHeading()}
          </h1>

          <div
            key={`${moleculeId}-${showExplanation ? 'explain' : 'prompt'}`}
            className="landing-lesson-copy landing-copy-swap"
            aria-live="polite"
          >
            {showExplanation ? (
              <>
                <h2 className="landing-explanation-title">
                  {molecule.explanationTitle}
                </h2>
                <p className="landing-lead">{molecule.explanationBody}</p>
              </>
            ) : (
              <p className="landing-lead">{molecule.openingPrompt}</p>
            )}
          </div>

          <div className="landing-hero-actions">
            <button
              type="button"
              className="landing-btn-primary"
              aria-expanded={showExplanation}
              onClick={handleToggleExplanation}
            >
              {showExplanation ? 'Quay lại mô hình' : 'Xem giải thích'}
            </button>

            <a
              href="#practice"
              className="landing-secondary-link"
              onClick={(event) => {
                event.preventDefault();
                onJumpToPractice();
              }}
            >
              Thử làm 1 câu hỏi
            </a>

            <Link to="/lab" className="landing-secondary-link">
              Vào phòng thí nghiệm
            </Link>
          </div>
        </div>

        <div className={`landing-hero-model${isIntroActive ? ' landing-hero-model-intro' : ''}`}>
          <div
            ref={stageRef}
            className={`molecule-stage${isIntroActive ? ' molecule-stage-intro' : ''}`}
          >
            <MoleculeCanvas
              moleculeId={moleculeId}
              showExplanation={showExplanation}
              hasManualRotation={hasManualRotation}
              resetCounter={resetCounter}
              introMode={canvasIntroMode}
              onManualRotate={() => setHasManualRotation(true)}
              onReset={handleResetView}
            />
          </div>

          <div
            className={`molecule-controls landing-reveal-item landing-reveal-delay-2${hideHeroCopy ? ' landing-reveal-hidden' : ''}`}
          >
            <div
              className="molecule-formula-group"
              role="group"
              aria-label="Chọn phân tử"
            >
              {MOLECULE_ORDER.map((id) => {
                const item = MOLECULES[id];
                const isSelected = id === moleculeId;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`formula-btn${isSelected ? ' formula-btn-active' : ''}`}
                    aria-pressed={isSelected}
                    onClick={() => handleSelectMolecule(id)}
                  >
                    {item.formulaLabel}
                  </button>
                );
              })}
            </div>

            {hasManualRotation ? (
              <button
                type="button"
                className="model-reset-btn"
                onClick={handleResetView}
              >
                Đặt lại góc nhìn
              </button>
            ) : (
              <span className="model-hint">Kéo để xoay</span>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
