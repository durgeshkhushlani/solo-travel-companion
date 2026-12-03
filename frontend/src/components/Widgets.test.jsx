import { describe, it, expect, vi } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import FormattedText from './FormattedText.jsx';
import TagPicker from './TagPicker.jsx';
import TagList from './TagList.jsx';
import PlanCard from './PlanCard.jsx';
import Avatar from './Avatar.jsx';
import { ConfirmProvider, useConfirm } from './Confirm.jsx';
import { makePlan } from '../test/fixtures.js';
import { formatMessageTime } from '../utils/format.js';
import { INTERESTS } from '../utils/interests.js';

describe('FormattedText', () => {
  it('shows_bold_and_bullets_instead_of_raw_stars', () => {
    render(<FormattedText text={'Yes, one trek:\n* **Title:** Kedarkantha\n* **Status:** OPEN'} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
    expect(screen.getByText('Title:').tagName).toBe('STRONG');
    expect(document.body).not.toHaveTextContent('**');
  });

  it('never_turns_model_text_into_html', () => {
    render(<FormattedText text={'<img src=x onerror=alert(1)> **ok**'} />);

    expect(document.querySelector('img')).toBeNull();
    expect(screen.getByText('ok').tagName).toBe('STRONG');
  });
});

describe('TagPicker', () => {
  it('toggles_tags_and_reports_the_new_list', async () => {
    const onChange = vi.fn();
    render(<TagPicker value={['food']} onChange={onChange} />);

    await userEvent.click(screen.getByRole('button', { name: /Trekking/ }));
    await userEvent.click(screen.getByRole('button', { name: /Food/ }));

    expect(onChange).toHaveBeenNthCalledWith(1, ['food', 'trekking']);
    expect(onChange).toHaveBeenNthCalledWith(2, []);
  });

  it('offers_only_the_fixed_list_and_no_text_box', () => {
    render(<TagPicker value={[]} onChange={() => {}} />);

    expect(screen.getAllByRole('button')).toHaveLength(INTERESTS.length);
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });
});

describe('TagList', () => {
  it('shows_labels_and_a_plus_count_past_the_limit', () => {
    render(<TagList tags={['trekking', 'food', 'beaches', 'culture']} limit={2} />);

    expect(screen.getByText(/Trekking/)).toBeInTheDocument();
    expect(screen.getByText('+2')).toBeInTheDocument();
  });
});

describe('PlanCard', () => {
  it('is_one_link_to_the_trip_that_stretches_over_the_whole_card', () => {
    render(<MemoryRouter><PlanCard plan={makePlan({ id: 'p7', title: 'Hampi Trek' })} /></MemoryRouter>);

    const link = screen.getByRole('link', { name: 'Hampi Trek' });

    expect(link).toHaveAttribute('href', '/plans/p7');
    expect(link.className).toContain('after:absolute');
    expect(link.className).toContain('after:inset-0');
    expect(screen.getAllByRole('link')).toHaveLength(1);
  });
});

describe('Avatar', () => {
  it('shows_two_initials_when_there_is_no_photo', () => {
    render(<Avatar name="Asha Verma" />);

    expect(screen.getByRole('img', { name: "Asha Verma's avatar" })).toHaveTextContent('AV');
  });

  it('shows_the_photo_when_there_is_one', () => {
    render(<Avatar name="Asha" photoUrl="https://x.test/a.png" />);

    expect(screen.getByRole('img', { name: "Asha's photo" })).toHaveAttribute('src', 'https://x.test/a.png');
  });
});

describe('Confirm', () => {
  function Probe({ onAnswer }) {
    const confirm = useConfirm();
    return (
      <button type="button" onClick={async () => onAnswer(await confirm({ title: 'Sure?', message: 'Really?', confirmLabel: 'Do it' }))}>
        ask
      </button>
    );
  }
  const setup = () => {
    const onAnswer = vi.fn();
    render(<ConfirmProvider><Probe onAnswer={onAnswer} /></ConfirmProvider>);
    return onAnswer;
  };

  it('resolves_true_only_when_the_person_confirms', async () => {
    const onAnswer = setup();

    await userEvent.click(screen.getByText('ask'));
    await userEvent.click(within(screen.getByRole('dialog')).getByRole('button', { name: 'Do it' }));

    expect(onAnswer).toHaveBeenCalledWith(true);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('resolves_false_on_cancel_and_on_escape', async () => {
    const onAnswer = setup();

    await userEvent.click(screen.getByText('ask'));
    await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
    await userEvent.click(screen.getByText('ask'));
    await userEvent.keyboard('{Escape}');

    expect(onAnswer).toHaveBeenNthCalledWith(1, false);
    expect(onAnswer).toHaveBeenNthCalledWith(2, false);
  });

  it('puts_the_focus_on_the_safe_button', async () => {
    setup();

    await userEvent.click(screen.getByText('ask'));

    expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus();
  });
});

describe('formatMessageTime', () => {
  const now = new Date('2026-12-07T15:00:00');

  it('shows_only_the_time_for_today', () => {
    expect(formatMessageTime('2026-12-07T09:05:00', now)).toMatch(/^9:05 ?AM$/);
  });

  it('adds_the_day_for_earlier_messages', () => {
    expect(formatMessageTime('2026-12-05T21:30:00', now)).toMatch(/^5 Dec, 9:30 ?PM$/);
  });

  it('returns_nothing_for_a_bad_date', () => {
    expect(formatMessageTime('nope', now)).toBe('');
  });
});
