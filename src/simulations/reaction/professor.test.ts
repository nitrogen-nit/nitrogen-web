import { describe, expect, it } from 'vitest';
import { VOICE_ENABLED, voiceUrl } from './labSound';
import { ALL_LINES, performanceAt, voiceId } from './professor';
import { EXPERIMENTS } from './reactionData';
import { FACES } from './stage/expression';

describe('nhà bác học', () => {
  it.runIf(VOICE_ENABLED)('mọi lời thoại đều có file giọng đọc (thiếu thì chạy scripts/make-voice.py)', () => {
    expect(ALL_LINES.filter((line) => !voiceUrl(line))).toEqual([]);
    expect(new Set(ALL_LINES.map(voiceId)).size).toBe(new Set(ALL_LINES).size);
  });

  it('dùng đủ mọi tâm trạng, và câu nào nói ra cũng nằm trong danh sách có giọng', () => {
    const moods = new Set<string>();
    for (const experiment of EXPERIMENTS) {
      for (const guess of [null, experiment.title, experiment.wrong[0]]) {
        for (let progress = 0; progress <= 1; progress += 0.02) {
          const { line, mood } = performanceAt(experiment, Math.min(1, progress), guess);
          expect(ALL_LINES).toContain(line);
          moods.add(mood);
        }
        moods.add(performanceAt(experiment, 1, guess).mood);
      }
    }
    expect([...moods].sort()).toEqual(Object.keys(FACES).sort());
  });
});
