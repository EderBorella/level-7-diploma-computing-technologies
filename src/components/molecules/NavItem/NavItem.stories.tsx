import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { NavItem } from './NavItem';

const meta: Meta<typeof NavItem> = {
  title: 'Molecules/NavItem',
  component: NavItem,
  decorators: [
    Story => (
      <MemoryRouter>
        <nav aria-label="Example" style={{ inlineSize: '16rem' }}>
          <Story />
        </nav>
      </MemoryRouter>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'One entry in the main navigation. The entry for the page you are on is announced as the current page and carries a heavy leading edge, so it is obvious without relying on the fill colour.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof NavItem>;

export const Default: Story = {
  args: { to: '/orders', icon: 'parcel', label: 'Orders' },
};

export const Active: Story = {
  args: { to: '/orders', icon: 'parcel', label: 'Orders', active: true },
};

export const WithCount: Story = {
  args: { to: '/exceptions', icon: 'alert', label: 'Exceptions', count: 7 },
};

export const WithNoneOutstanding: Story = {
  args: { to: '/exceptions', icon: 'alert', label: 'Exceptions', count: 0 },
};

export const FullNavigation: Story = {
  render: () => (
    <>
      <NavItem to="/" icon="chart" label="Dashboard" />
      <NavItem to="/orders" icon="parcel" label="Orders" active />
      <NavItem to="/routes" icon="route" label="Rounds" />
      <NavItem to="/drivers" icon="users" label="Drivers" />
      <NavItem to="/exceptions" icon="alert" label="Exceptions" count={7} />
    </>
  ),
};
