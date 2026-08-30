import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { RoleNav } from './RoleNav';

const ADMIN = [
  { to: '/admin', label: 'Active deliveries', icon: 'parcel' as const },
  { to: '/admin/new', label: 'New booking', icon: 'plus' as const },
  { to: '/admin/routes', label: 'Rounds', icon: 'route' as const },
  { to: '/admin/users', label: 'Users', icon: 'users' as const },
];

const MANAGEMENT = [
  { to: '/management', label: 'Performance', icon: 'chart' as const },
  { to: '/management/service', label: 'Customer service', icon: 'user' as const },
  { to: '/management/reports', label: 'Reports', icon: 'download' as const },
  { to: '/management/exceptions', label: 'Exceptions', icon: 'alert' as const, count: 9 },
];

const meta: Meta<typeof RoleNav> = {
  title: 'Organisms/RoleNav',
  component: RoleNav,
  decorators: [
    Story => (
      <MemoryRouter>
        <div style={{ maxInlineSize: '18rem' }}>
          <Story />
        </div>
      </MemoryRouter>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'The navigation for whichever role is signed in. Each entry shows a word beside its glyph, and the page you are on is announced as the current page, not merely tinted.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof RoleNav>;

export const Administrator: Story = {
  args: { entries: ADMIN, currentPath: '/admin' },
};

export const ManagementWithCount: Story = {
  args: { entries: MANAGEMENT, currentPath: '/management/exceptions' },
};

export const Horizontal: Story = {
  args: { entries: ADMIN, currentPath: '/admin/routes', orientation: 'horizontal' },
  // Only the width changes here. The router comes from the meta decorator -
  // adding a second one nests a Router inside a Router, which React Router
  // refuses outright.
  decorators: [
    Story => (
      <div style={{ maxInlineSize: '52rem' }}>
        <Story />
      </div>
    ),
  ],
};
