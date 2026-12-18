import { DEMO_TOPICS } from './mockPracticeData';
import type { PracticeTopic } from '../types/practice';

export interface LandingQuestionTranslation {
  topicTitle: string;
  prompt: string;
  optionTextById: Record<string, string>;
  correctOptionId: string;
  explanationLead: string;
  explanationBody: string;
}

export interface LandingPracticeItem {
  topic: PracticeTopic;
  questionId: string;
  topicTitle: string;
  prompt: string;
  options: Array<{ id: string; text: string }>;
  correctOptionId: string;
  explanationLead: string;
  explanationBody: string;
}

/**
 * Bảng ánh xạ tiếng Việt theo ID câu hỏi và ID đáp án ổn định từ DEMO_TOPICS,
 * giúp câu trả lời kiểm tra ở Landing đồng bộ hoàn toàn sang /dashboard và /practice.
 */
export const LANDING_QUESTION_LOOKUP: Record<string, LandingQuestionTranslation> = {
  'q-atomic-1': {
    topicTitle: 'Cấu tạo nguyên tử',
    prompt:
      'Nguyên tử nguyên tố sodium (Na) có số hiệu nguyên tử Z = 11. Ở trạng thái cơ bản, số electron ở lớp ngoài cùng là bao nhiêu?',
    optionTextById: {
      a: '1 electron',
      b: '2 electron',
      c: '7 electron',
      d: '8 electron',
    },
    correctOptionId: 'a',
    explanationLead: '1 electron.',
    explanationBody:
      'Lớp thứ nhất chứa 2 electron và lớp thứ hai chứa 8 electron, nên lớp thứ ba (lớp ngoài cùng) còn lại 1 electron.',
  },
  'q-periodic-1': {
    topicTitle: 'Bảng tuần hoàn',
    prompt:
      'Trong bảng tuần hoàn các nguyên tố hóa học, các nguyên tử ở trạng thái cơ bản thuộc cùng một chu kì có chung đặc điểm nào?',
    optionTextById: {
      a: 'Cùng số electron ở lớp ngoài cùng',
      b: 'Cùng số lớp electron trong nguyên tử',
      c: 'Cùng số hiệu nguyên tử',
      d: 'Cùng số neutron trong hạt nhân',
    },
    correctOptionId: 'b',
    explanationLead: 'Cùng số lớp electron trong nguyên tử.',
    explanationBody:
      'Ví dụ carbon và nitrogen đều thuộc chu kì 2 nên nguyên tử của chúng đều có 2 lớp electron.',
  },
  'q-bonding-1': {
    topicTitle: 'Liên kết hóa học',
    prompt:
      'Liên kết giữa nguyên tử oxygen và nguyên tử hydrogen trong phân tử nước (H₂O) thuộc loại liên kết nào?',
    optionTextById: {
      a: 'Liên kết ion',
      b: 'Liên kết cộng hóa trị phân cực',
      c: 'Liên kết cộng hóa trị không phân cực',
      d: 'Liên kết kim loại',
    },
    correctOptionId: 'b',
    explanationLead: 'Liên kết cộng hóa trị phân cực.',
    explanationBody:
      'Nguyên tử oxygen hút cặp electron dùng chung mạnh hơn hydrogen, làm liên kết O–H bị phân cực.',
  },
};

export const DEFAULT_LANDING_TOPIC_ID = 'chemical-bonding';

export function buildLandingPracticeItems(
  topics: PracticeTopic[] = DEMO_TOPICS,
): LandingPracticeItem[] {
  const items: LandingPracticeItem[] = [];

  for (const topic of topics) {
    const questionId = topic.sampleQuestion.id;
    const translation = LANDING_QUESTION_LOOKUP[questionId];
    if (!translation) {
      continue;
    }

    items.push({
      topic,
      questionId,
      topicTitle: translation.topicTitle,
      prompt: translation.prompt,
      options: topic.sampleQuestion.options.map((opt) => ({
        id: opt.id,
        text: translation.optionTextById[opt.id] ?? opt.text,
      })),
      correctOptionId: translation.correctOptionId,
      explanationLead: translation.explanationLead,
      explanationBody: translation.explanationBody,
    });
  }

  return items;
}
