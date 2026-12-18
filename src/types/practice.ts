export type TopicIllustrationKey =
  | 'atomic-structure'
  | 'periodic-table'
  | 'chemical-bonding';

export interface GradeOption {
  id: string;
  label: string;
}

export interface SampleQuestionOption {
  id: string;
  label: string;
  text: string;
}

export interface SampleQuestion {
  id: string;
  prompt: string;
  options: SampleQuestionOption[];
}

export interface PracticeTopic {
  id: string;
  gradeId: string;
  title: string;
  formatLabel: string;
  questionCount: number | null;
  illustration: TopicIllustrationKey;
  sampleQuestion: SampleQuestion;
}

export type PracticeAttemptStatus = 'IN_PROGRESS' | 'COMPLETED';

export interface PracticeAttempt {
  id: string;
  topicId: string;
  gradeId: string;
  status: PracticeAttemptStatus;
  startedAt: string;
  selectedOptionId?: string;
}

export interface StudentProfile {
  initials: string;
  fullName: string;
}

export interface DashboardData {
  grades: GradeOption[];
  topics: PracticeTopic[];
  attempts: PracticeAttempt[];
  profile: StudentProfile;
}

export type TopicActionKind = 'start' | 'continue';

