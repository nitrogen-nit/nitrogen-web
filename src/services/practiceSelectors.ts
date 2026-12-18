import type {
  PracticeAttempt,
  PracticeTopic,
  TopicActionKind,
} from '../types/practice';

function toTimestamp(isoString: string): number {
  const parsed = Date.parse(isoString);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function getActiveAttemptForTopic(
  attempts: PracticeAttempt[],
  topicId: string,
): PracticeAttempt | null {
  let latest: PracticeAttempt | null = null;

  for (const attempt of attempts) {
    if (attempt.status !== 'IN_PROGRESS' || attempt.topicId !== topicId) {
      continue;
    }

    if (!latest || toTimestamp(attempt.startedAt) > toTimestamp(latest.startedAt)) {
      latest = attempt;
    }
  }

  return latest;
}

export function getLatestActiveAttemptForTopics(
  attempts: PracticeAttempt[],
  topics: PracticeTopic[],
): { attempt: PracticeAttempt; topic: PracticeTopic } | null {
  const topicById = new Map(topics.map((topic) => [topic.id, topic]));
  let latest: PracticeAttempt | null = null;

  for (const attempt of attempts) {
    if (attempt.status !== 'IN_PROGRESS' || !topicById.has(attempt.topicId)) {
      continue;
    }

    if (!latest || toTimestamp(attempt.startedAt) > toTimestamp(latest.startedAt)) {
      latest = attempt;
    }
  }

  if (!latest) {
    return null;
  }

  const matchedTopic = topicById.get(latest.topicId);
  return matchedTopic ? { attempt: latest, topic: matchedTopic } : null;
}

export function getTopicActionKind(
  attempts: PracticeAttempt[],
  topicId: string,
): TopicActionKind {
  return getActiveAttemptForTopic(attempts, topicId) ? 'continue' : 'start';
}

export function formatTopicMeta(topic: PracticeTopic): string {
  if (typeof topic.questionCount === 'number') {
    return `${topic.formatLabel} · ${topic.questionCount} câu hỏi`;
  }
  return topic.formatLabel;
}

export type ActiveBannerState =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'empty-topics' }
  | { kind: 'in-progress'; attempt: PracticeAttempt; topic: PracticeTopic }
  | { kind: 'first-practice'; topic: PracticeTopic };

export function resolveActiveBannerState(params: {
  topics: PracticeTopic[];
  attempts: PracticeAttempt[];
  isLoading: boolean;
  error: string | null;
}): ActiveBannerState {
  if (params.isLoading) {
    return { kind: 'loading' };
  }

  if (params.error) {
    return { kind: 'error', message: params.error };
  }

  if (params.topics.length === 0) {
    return { kind: 'empty-topics' };
  }

  const active = getLatestActiveAttemptForTopics(params.attempts, params.topics);
  if (active) {
    return {
      kind: 'in-progress',
      attempt: active.attempt,
      topic: active.topic,
    };
  }

  return {
    kind: 'first-practice',
    topic: params.topics[0],
  };
}

