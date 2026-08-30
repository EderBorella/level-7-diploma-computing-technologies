import type { Decorator, Meta, StoryObj } from '@storybook/react-vite';
import { MotionProvider } from '../../../motion/motionContext';
import { MotionOverlay } from './MotionOverlay';

const NEXT_STOP = {
  reference: 'FDL-2026-004833',
  address: { line1: '118 Basingstoke Road', town: 'Reading', postcode: 'RG2 0JH' },
  eta: '14:20',
};

const meta: Meta<typeof MotionOverlay> = {
  title: 'Organisms/MotionOverlay',
  component: MotionOverlay,
  decorators: [
    Story => (
      <div style={{ maxInlineSize: '24.5rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'What a driver sees while the vehicle is moving: the next stop, the arrival time, the drops left, and one working control, the call to the control room. Everything else is drawn but disabled. This is required by the Health and Safety (Display Screen Equipment) Regulations 1992, so it is not a setting anyone can turn off. While the vehicle is stationary this component renders nothing.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof MotionOverlay>;

/** Forced into motion so the summary-only view is always shown here. */
const inMotion: Decorator = Story => (
  <MotionProvider state="in-motion">
    <Story />
  </MotionProvider>
);

export const InMotion: Story = {
  decorators: [inMotion],
  args: { nextStop: NEXT_STOP, dropsRemaining: 6 },
};

export const LastDrop: Story = {
  decorators: [inMotion],
  args: { nextStop: NEXT_STOP, dropsRemaining: 1 },
};

export const RunFinished: Story = {
  decorators: [inMotion],
  args: { dropsRemaining: 0 },
};

export const Stationary: Story = {
  decorators: [
    Story => (
      <MotionProvider state="stationary">
        <div>
          <p>
            Stationary: the overlay renders nothing, and the driver screens keep all
            their controls.
          </p>
          <Story />
        </div>
      </MotionProvider>
    ),
  ],
  args: { nextStop: NEXT_STOP, dropsRemaining: 6 },
};
