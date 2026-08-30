import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { Link } from './Link';

const meta: Meta<typeof Link> = {
  title: 'Atoms/Link',
  component: Link,
  decorators: [
    Story => (
      <MemoryRouter>
        <Story />
      </MemoryRouter>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'Navigation between screens. It wraps React Router so routing stays client-side, and keeps the underline, because an underline is what people recognise as a link.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Link>;

export const Default: Story = { args: { to: '/orders', children: 'View all orders' } };

export const Quiet: Story = {
  args: { to: '/orders/FDL-2026-004821', variant: 'quiet', children: 'FDL-2026-004821' },
};

export const WithLeadingIcon: Story = {
  args: { to: '/routes', icon: 'arrow-left', children: 'Back to routes' },
};

export const WithTrailingIcon: Story = {
  args: { to: '/exceptions', trailingIcon: 'chevron-right', children: 'Open exceptions' },
};

export const Standalone: Story = {
  args: {
    to: '/driver/route',
    standalone: true,
    trailingIcon: 'chevron-right',
    children: 'Start my round',
  },
};
