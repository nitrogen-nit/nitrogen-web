import type { Judgement } from './amounts';
import type { AmountLabState } from './useAmountLab';

const FEEDBACK: Record<Exclude<Judgement, 'right'>, string> = {
  less: 'Chưa đủ. Thêm nữa rồi chốt lại.',
  more: 'Quá tay rồi. Hóa chất đã cho vào thì không lấy ra được, làm cốc khác nhé.',
  between: 'Chưa đúng. Xem đồ thị để biết nên thêm hay làm lại.',
};

interface AmountGoalsProps {
  lab: AmountLabState;
  onSubmit: () => void;
  onNextExperiment: () => void;
}

export function AmountGoals({ lab, onSubmit, onNextExperiment }: AmountGoalsProps) {
  const { spec, goalIndex, verdict, solved } = lab;
  if (!spec) {
    return null;
  }
  const goal = spec.goals[goalIndex];
  const isLast = goalIndex === spec.goals.length - 1;
  return (
    <section className="lab-goal" data-result={verdict ?? 'none'} aria-label="Thử thách">
      <ol>
        {spec.goals.map((item, i) => (
          <li key={item.text}>
            <button
              type="button"
              aria-current={i === goalIndex}
              aria-label={`Thử thách ${i + 1}${solved.includes(i) ? ', đã xong' : ''}`}
              onClick={() => lab.openGoal(i)}
            >
              {solved.includes(i) ? '✓' : i + 1}
            </button>
          </li>
        ))}
      </ol>
      <div className="lab-goal-text">
        <h2>Thử thách: {goal.text}</h2>
        <p role="status">
          {verdict === 'right' ? `Đúng rồi! ${goal.why}` : verdict ? FEEDBACK[verdict] : 'Cho vào tới lượng em chọn rồi bấm chốt.'}
        </p>
      </div>
      {verdict === 'more' ? (
        <button type="button" className="btn-primary" onClick={lab.newCup}>
          Lấy cốc mới
        </button>
      ) : verdict !== 'right' ? (
        <button type="button" className="btn-primary" disabled={lab.added === 0} onClick={onSubmit}>
          Chốt lượng này
        </button>
      ) : isLast ? (
        <button type="button" className="btn-primary" onClick={onNextExperiment}>
          Thí nghiệm khác
        </button>
      ) : (
        <button type="button" className="btn-primary" onClick={lab.nextGoal}>
          Thử thách tiếp
        </button>
      )}
    </section>
  );
}
