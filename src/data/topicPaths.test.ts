import { describe, expect, it } from 'vitest';
import { findElement } from '../chemistry/elements';
import { findExperiment } from '../simulations/reaction/reactionData';
import { DEMO_TOPICS } from './mockPracticeData';
import { pathOf, stepUrl, TOPIC_IDS } from './topicPaths';

describe('chuỗi mô phỏng theo chủ đề', () => {
  it('mọi chủ đề mẫu đều có chuỗi, và mọi bước đều trỏ tới nội dung có thật', () => {
    expect(TOPIC_IDS.sort()).toEqual(DEMO_TOPICS.map((topic) => topic.id).sort());
    for (const id of TOPIC_IDS) {
      for (const step of pathOf(id)) {
        const target = step.kind === 'element' ? findElement(step.id) : findExperiment(step.id);
        expect(target, `${id}: ${step.id}`).toBeDefined();
      }
    }
  });

  it('không lộ đáp án của phần đoán', () => {
    for (const step of TOPIC_IDS.flatMap(pathOf)) {
      const title = step.kind === 'experiment' ? findExperiment(step.id)?.title : undefined;
      if (title) {
        expect(`${step.label} ${step.goal}`.toLowerCase()).not.toContain(title.toLowerCase());
      }
    }
  });

  it('chủ đề lạ thì không có chuỗi', () => {
    expect(pathOf('khong-co')).toEqual([]);
    expect(pathOf('constructor')).toEqual([]);
    expect(pathOf(null)).toEqual([]);
  });

  it('tạo đúng đường dẫn', () => {
    expect(stepUrl('periodic-table', pathOf('periodic-table')[0])).toBe(
      '/elements?e=F&color=electronegativity&topic=periodic-table',
    );
    expect(stepUrl('atomic-structure', pathOf('atomic-structure')[2])).toBe('/lab?exp=flame-k&topic=atomic-structure');
  });
});
