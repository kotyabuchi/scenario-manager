import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { authorFeedback } from '../../__mocks__/feedbackMocks';
import { ActionSection } from './ActionSection';

vi.mock('next/navigation', () => ({ useRouter: () => ({ push: vi.fn() }) }));
vi.mock('../../actions', () => ({ deleteFeedbackAction: vi.fn() }));
vi.mock('@/components/blocks/FeedbackModal', () => ({
  FeedbackModal: () => null,
}));

describe('作者の操作', () => {
  it.each([
    { isAuthor: true, status: 'NEW', canEdit: true, canDelete: true },
    { isAuthor: true, status: 'TRIAGED', canEdit: true, canDelete: false },
    { isAuthor: true, status: 'PLANNED', canEdit: false, canDelete: false },
    { isAuthor: false, status: 'NEW', canEdit: false, canDelete: false },
  ])('isAuthor=$isAuthor の $status では編集=$canEdit、削除=$canDelete', ({
    isAuthor,
    status,
    canEdit,
    canDelete,
  }) => {
    render(
      <ActionSection
        feedbackId={authorFeedback.feedbackId}
        isAuthor={isAuthor}
        status={status}
        feedback={authorFeedback}
      />,
    );

    expect(
      Boolean(
        screen.queryByRole('button', { name: 'このフィードバックを編集' }),
      ),
    ).toBe(canEdit);
    expect(
      Boolean(
        screen.queryByRole('button', { name: 'このフィードバックを削除' }),
      ),
    ).toBe(canDelete);
  });
});
