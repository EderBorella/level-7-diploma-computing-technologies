import type { Meta, StoryObj } from '@storybook/react-vite';
import { Annotation } from './Annotation';
import { Text } from '../Text/Text';

const meta: Meta<typeof Annotation> = {
  title: 'Atoms/Annotation',
  component: Annotation,
  parameters: {
    docs: {
      description: {
        component:
          'A reviewer\u2019s note that appears in wireframe mode and disappears in the prototype. Switch the Fidelity control in the toolbar to wireframe to see it; in prototype mode these stories render nothing but the surrounding copy.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Annotation>;

export const Inline: Story = {
  args: { children: 'Drivers see this row only while stationary.' },
};

export const Block: Story = {
  args: {
    block: true,
    children: 'Sorted by due time, then by distance from the depot. Failed drops stay at the top.',
  },
};

export const AlongsideContent: Story = {
  render: () => (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--s-2)' }}>
      <Text weight="bold">Route RT-014, Reading south</Text>
      <Annotation>Eighteen stops. The count comes from the seeded data, not a live feed.</Annotation>
      <Text tone="muted" size="sm">18 stops, 3 remaining.</Text>
    </div>
  ),
};
