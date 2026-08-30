import { useState } from 'react';
import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Button } from '../../atoms';
import { ConfirmDialog, type ConfirmDialogProps } from './ConfirmDialog';

const meta: Meta<typeof ConfirmDialog> = {
  title: 'Molecules/ConfirmDialog',
  component: ConfirmDialog,
  parameters: {
    docs: {
      description: {
        component:
          'A question that has to be answered before anything else happens. Focus moves into the dialog when it opens, stays inside while it is open, and returns to the button that opened it afterwards. Escape closes it, and the buttons say what they do rather than "OK".',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof ConfirmDialog>;

function Demo({ openLabel, ...props }: Omit<ConfirmDialogProps, 'open' | 'onConfirm' | 'onCancel'> & { openLabel: string }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="secondary" onClick={() => setOpen(true)}>
        {openLabel}
      </Button>
      <ConfirmDialog
        {...props}
        open={open}
        onConfirm={() => setOpen(false)}
        onCancel={() => setOpen(false)}
      />
    </>
  );
}

export const Open: Story = {
  args: {
    open: true,
    title: 'Cancel this booking?',
    description:
      'The customer will be told the collection is no longer happening. You can book it again afterwards.',
    confirmLabel: 'Cancel the booking',
    cancelLabel: 'Keep the booking',
    onConfirm: () => {},
    onCancel: () => {},
  },
};

export const Danger: Story = {
  args: {
    open: true,
    tone: 'danger',
    title: 'Mark this delivery as failed?',
    description:
      'The parcel returns to the depot and the customer is told the same day. This cannot be undone from the driver screen.',
    confirmLabel: 'Mark as failed',
    cancelLabel: 'Go back',
    onConfirm: () => {},
    onCancel: () => {},
  },
};

export const OpensAndReturnsFocus: Story = {
  render: () => (
    <Demo
      openLabel="Amend the round"
      title="Amend this round?"
      description="Stops already delivered stay as they are. The remaining stops are re-ordered."
      confirmLabel="Amend the round"
      cancelLabel="Leave it as it is"
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const opener = canvas.getByRole('button', { name: 'Amend the round' });

    await userEvent.click(opener);
    const dialog = await canvas.findByRole('dialog');
    await expect(dialog).toHaveAttribute('aria-modal', 'true');

    await userEvent.keyboard('{Escape}');
    await expect(canvas.queryByRole('dialog')).toBeNull();
    await expect(opener).toHaveFocus();
  },
};
