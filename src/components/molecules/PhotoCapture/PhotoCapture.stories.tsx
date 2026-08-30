import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { PhotoCapture } from './PhotoCapture';

const meta: Meta<typeof PhotoCapture> = {
  title: 'Molecules/PhotoCapture',
  component: PhotoCapture,
  parameters: {
    docs: {
      description: {
        component:
          'The doorstep photograph. The camera is mocked (nothing opens a lens and nothing is stored) but the buttons and the wording are the real ones, so the flow can be judged honestly. Taking a photograph attaches the standard placeholder image.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof PhotoCapture>;

export const Empty: Story = {
  args: { label: 'Photograph of where it was left' },
};

export const Captured: Story = {
  args: { label: 'Photograph of where it was left', defaultCaptured: true },
};

export const CustomHint: Story = {
  args: {
    label: 'Photograph of the damage',
    hint: 'Show the damaged face of the parcel and the label in the same shot.',
  },
};

export const TakesAPhotograph: Story = {
  args: { label: 'Photograph of where it was left' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole('button', { name: /Take photograph/ }));
    await expect(canvas.getByRole('button', { name: /Retake photograph/ })).toBeInTheDocument();
  },
};
