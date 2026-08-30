import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { DriverShell } from './DriverShell';
import { Heading, Text } from '../../atoms';

const meta: Meta<typeof DriverShell> = {
  title: 'Templates/DriverShell',
  component: DriverShell,
  parameters: {
    layout: 'fullscreen',
    viewport: { defaultViewport: 'mobile1' },
    docs: {
      description: {
        component:
          'The frame for the in-cab screens, drawn at 390px. Switch the Motion state in the toolbar to see the content region replaced by the summary-only view and the bottom bar withdrawn.',
      },
    },
  },
  decorators: [
    Story => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof DriverShell>;

export const Default: Story = {
  args: {
    runReference: 'RUN-2026-0812',
    runSummary: 'Owen Hartley, 6 drops outstanding',
    dropsRemaining: 6,
    nextStop: {
      reference: 'FDL-2026-004821',
      address: { line1: '14 Cardigan Road', town: 'Reading', postcode: 'RG1 5QW' },
      eta: '14:20',
    },
    actions: [
      { label: 'Run sheet', icon: 'route' },
      { label: 'Next stop', icon: 'pin', variant: 'primary' },
      { label: 'Report a problem', icon: 'warning' },
    ],
    children: (
      <section>
        <Heading level={1} size="xl">
          Today&rsquo;s run
        </Heading>
        <Text as="p" tone="muted">
          The stop list renders here.
        </Text>
      </section>
    ),
  },
};
