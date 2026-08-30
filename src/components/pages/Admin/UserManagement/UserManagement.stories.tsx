import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { StoreProvider } from '../../../../store/storeContext';
import { UserManagement } from './UserManagement';

const meta: Meta<typeof UserManagement> = {
  title: 'Pages/Admin/UserManagement',
  component: UserManagement,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The accounts that can sign in, and how one is switched off. Accounts are deactivated rather than deleted, which is what an audit trail needs, and the change is confirmed before it happens. Traces SR-18.',
      },
    },
  },
  decorators: [
    Story => (
      <StoreProvider>
        <MemoryRouter initialEntries={['/admin/users']}>
          <Story />
        </MemoryRouter>
      </StoreProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof UserManagement>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: [
          '**Purpose.** Lists everyone who can sign in, the role each of them holds, and whether the account is still open, and lets an administrator deactivate or reactivate one.',
          '',
          '**Links to.** Nothing else, account administration is finished here. The Download control is a prototype control and is labelled as one.',
          '**Linked from.** The "Users" entry in the primary navigation.',
          '',
          '**Click path.** /admin → Users → Deactivate in the row → Deactivate the account. 3 clicks.',
        ].join('\n'),
      },
    },
  },
};
