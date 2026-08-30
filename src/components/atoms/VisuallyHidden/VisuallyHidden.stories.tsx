import type { Meta, StoryObj } from '@storybook/react-vite';
import { VisuallyHidden } from './VisuallyHidden';
import { Text } from '../Text/Text';

const meta: Meta<typeof VisuallyHidden> = {
  title: 'Atoms/VisuallyHidden',
  component: VisuallyHidden,
  parameters: {
    docs: {
      description: {
        component:
          'Text that is read aloud but never drawn. It fills in context a sighted reader gets from the layout, such as which column a figure belongs to. Nothing here renders, so the stories show it in place.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof VisuallyHidden>;

export const InContext: Story = {
  render: () => (
    <Text>
      <VisuallyHidden>Deliveries completed today: </VisuallyHidden>
      14 of 18
    </Text>
  ),
};

export const Standalone: Story = {
  render: () => (
    <div>
      <VisuallyHidden as="div">Route summary for Tuesday 28 August 2026.</VisuallyHidden>
      <Text tone="muted" size="sm">
        There is hidden text directly above this line. Inspect the DOM, or listen with a screen
        reader, to find it.
      </Text>
    </div>
  ),
};
