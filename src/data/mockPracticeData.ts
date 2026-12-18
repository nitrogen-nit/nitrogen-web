import type {
  GradeOption,
  PracticeAttempt,
  PracticeTopic,
  StudentProfile,
} from '../types/practice';

export const DEMO_PROFILE: StudentProfile = {
  initials: 'MA',
  fullName: 'Minh Anh',
};

export const DEMO_GRADES: GradeOption[] = [
  {
    id: 'chem-10',
    label: 'Hóa học 10',
  },
];

export const DEMO_TOPICS: PracticeTopic[] = [
  {
    id: 'atomic-structure',
    gradeId: 'chem-10',
    title: 'Cấu tạo nguyên tử',
    formatLabel: 'Trắc nghiệm',
    questionCount: 5,
    illustration: 'atomic-structure',
    sampleQuestion: {
      id: 'q-atomic-1',
      prompt:
        'Nguyên tử nguyên tố sodium (Na) có số hiệu nguyên tử Z = 11. Số electron ở lớp ngoài cùng của nguyên tử Na là bao nhiêu?',
      options: [
        { id: 'a', label: 'A', text: '1 electron' },
        { id: 'b', label: 'B', text: '2 electron' },
        { id: 'c', label: 'C', text: '7 electron' },
        { id: 'd', label: 'D', text: '8 electron' },
      ],
    },
  },
  {
    id: 'periodic-table',
    gradeId: 'chem-10',
    title: 'Bảng tuần hoàn',
    formatLabel: 'Trắc nghiệm',
    questionCount: 5,
    illustration: 'periodic-table',
    sampleQuestion: {
      id: 'q-periodic-1',
      prompt:
        'Trong bảng tuần hoàn các nguyên tố hóa học, các nguyên tố thuộc cùng một chu kì có cùng đặc điểm nào sau đây?',
      options: [
        { id: 'a', label: 'A', text: 'Số electron ở lớp ngoài cùng' },
        { id: 'b', label: 'B', text: 'Số lớp electron trong nguyên tử' },
        { id: 'c', label: 'C', text: 'Số hiệu nguyên tử' },
        { id: 'd', label: 'D', text: 'Số neutron trong hạt nhân' },
      ],
    },
  },
  {
    id: 'chemical-bonding',
    gradeId: 'chem-10',
    title: 'Liên kết hóa học',
    formatLabel: 'Trắc nghiệm',
    questionCount: 5,
    illustration: 'chemical-bonding',
    sampleQuestion: {
      id: 'q-bonding-1',
      prompt:
        'Liên kết giữa nguyên tử oxygen và nguyên tử hydrogen trong phân tử nước (H₂O) thuộc loại liên kết nào sau đây?',
      options: [
        { id: 'a', label: 'A', text: 'Liên kết ion' },
        { id: 'b', label: 'B', text: 'Liên kết cộng hóa trị phân cực' },
        { id: 'c', label: 'C', text: 'Liên kết cộng hóa trị không phân cực' },
        { id: 'd', label: 'D', text: 'Liên kết kim loại' },
      ],
    },
  },
];

export const INITIAL_DEMO_ATTEMPTS: PracticeAttempt[] = [
  {
    id: 'demo-attempt-bonding-1',
    topicId: 'chemical-bonding',
    gradeId: 'chem-10',
    status: 'IN_PROGRESS',
    startedAt: '2026-12-18T14:00:00.000Z',
  },
];

