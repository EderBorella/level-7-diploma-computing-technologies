import type { Meta, StoryObj } from '@storybook/react-vite';
import { buildSeed } from '../../../data/seed';
import { UserTable } from './UserTable';

const { users } = buildSeed();

const meta: Meta<typeof UserTable> = {
  title: 'Organisms/UserTable',
  component: UserTable,
  decorators: [
    Story => (
      <div style={{ maxInlineSize: '62rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'The administrator list of accounts. Accounts are deactivated rather than deleted, so the record of who did what survives. It is built on DataTable, so it is a genuine table with a caption and proper headings.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof UserTable>;

export const AllAccounts: Story = {
  args: { users, onSetActive: () => {} },
};

export const DriversOnly: Story = {
  args: {
    caption: 'Driver accounts',
    users: users.filter(user => user.role === 'driver'),
    onSetActive: () => {},
  },
};

export const NoAccounts: Story = {
  args: { caption: 'Accounts matching your search', users: [], onSetActive: () => {} },
};
