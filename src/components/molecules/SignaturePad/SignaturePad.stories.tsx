import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { SignaturePad } from './SignaturePad';

const meta: Meta<typeof SignaturePad> = {
  title: 'Molecules/SignaturePad',
  component: SignaturePad,
  parameters: {
    docs: {
      description: {
        component:
          'Where the person at the door signs. Signing is a drag, and WCAG 2.2 says no essential action may depend on dragging, so "Confirm without signature" sits beside it as an equal path, the delivery is recorded either way, with no signature data in the second case.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof SignaturePad>;

export const Default: Story = {
  args: {
    label: 'Signature of the person receiving',
    onConfirm: () => {},
  },
};

export const CustomWording: Story = {
  args: {
    label: 'Signature of the warehouse supervisor',
    confirmLabel: 'Accept this signature',
    alternativeLabel: 'Record delivery without a signature',
    onConfirm: () => {},
  },
};

export const ConfirmsWithoutASignature: Story = {
  args: {
    label: 'Signature of the person receiving',
    onConfirm: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);

    // The drawn path is unavailable until something has been signed.
    await expect(canvas.getByRole('button', { name: /Confirm signature/ })).toBeDisabled();

    await userEvent.click(canvas.getByRole('button', { name: /Confirm without signature/ }));
    await expect(args.onConfirm).toHaveBeenCalledWith(undefined);
  },
};
