import type { Meta, StoryObj } from '@storybook/react-vite';
import { buildSeed } from '../../../data/seed';
import { ExceptionList } from './ExceptionList';

const { exceptions, orders } = buildSeed();

const meta: Meta<typeof ExceptionList> = {
  title: 'Organisms/ExceptionList',
  component: ExceptionList,
  decorators: [
    Story => (
      <div style={{ maxInlineSize: '58rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Everything that has gone wrong, with a way to settle it. Resolving asks for confirmation first, because closing an exception by a stray tap would quietly lose the record that it ever happened.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof ExceptionList>;

export const Outstanding: Story = {
  args: { exceptions, orders, onResolve: () => {} },
};

export const NothingOutstanding: Story = {
  args: {
    exceptions: exceptions.filter(exception => exception.resolved),
    orders,
    onResolve: () => {},
  },
};
