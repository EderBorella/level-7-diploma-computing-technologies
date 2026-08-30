import type { Meta, StoryObj } from '@storybook/react-vite';
import { Button } from '../../atoms';
import { Alert } from './Alert';

const meta: Meta<typeof Alert> = {
  title: 'Molecules/Alert',
  component: Alert,
  parameters: {
    docs: {
      description: {
        component:
          'A message about something that has just happened. Ordinary notices are announced politely when the reader reaches them; only something that must be dealt with straight away is marked urgent and interrupts. The tone is carried by a word and a glyph, never by the tint alone.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Alert>;

export const Information: Story = {
  args: {
    tone: 'info',
    title: 'Two orders are waiting to be assigned to a round.',
  },
};

export const Success: Story = {
  args: {
    tone: 'success',
    title: 'Delivery recorded',
    children: 'Proof of delivery saved for FDL-2026-004821 at 14:22.',
  },
};

export const Warning: Story = {
  args: {
    tone: 'warning',
    title: 'This driver is close to the daily driving limit.',
    children: 'Eight hours and ten minutes recorded against a nine hour limit.',
    action: <Button variant="secondary">Reassign the round</Button>,
  },
};

export const UrgentProblem: Story = {
  args: {
    tone: 'danger',
    urgent: true,
    title: 'The round could not be saved.',
    children: 'Nothing has been lost. Check the connection and try again.',
    action: <Button>Try again</Button>,
  },
};

export const Dismissable: Story = {
  args: {
    tone: 'info',
    title: 'Seed data reloaded',
    children: 'The prototype has been reset to its starting state.',
    onDismiss: () => {},
  },
};
