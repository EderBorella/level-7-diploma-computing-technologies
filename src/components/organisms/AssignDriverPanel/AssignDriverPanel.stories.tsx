import type { Meta, StoryObj } from '@storybook/react-vite';
import { buildSeed } from '../../../data/seed';
import { AssignDriverPanel } from './AssignDriverPanel';

const { drivers, vehicles } = buildSeed();

const meta: Meta<typeof AssignDriverPanel> = {
  title: 'Organisms/AssignDriverPanel',
  component: AssignDriverPanel,
  decorators: [
    Story => (
      <div style={{ maxInlineSize: '52rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'The list a planner picks a driver from. Hours already worked today are shown on every row against the nine hour daily limit, and anyone at or over it is flagged, the panel warns rather than hiding people, because the decision belongs to the planner.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof AssignDriverPanel>;

export const Default: Story = {
  args: {
    drivers: drivers.slice(0, 6),
    vehicles,
    orderReference: 'FDL-2026-004821',
    onAssign: () => {},
  },
};

export const WithSomeoneAlreadyAssigned: Story = {
  args: {
    drivers: drivers.slice(0, 6),
    vehicles,
    orderReference: 'FDL-2026-004821',
    assignedDriverId: drivers[1].id,
    onAssign: () => {},
  },
};

export const EveryDriverAtTheLimit: Story = {
  args: {
    drivers: drivers.slice(0, 3).map(driver => ({ ...driver, hoursToday: 9 })),
    vehicles,
    onAssign: () => {},
  },
};
