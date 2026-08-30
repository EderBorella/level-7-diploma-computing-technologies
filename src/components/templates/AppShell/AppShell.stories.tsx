import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { AppShell } from './AppShell';
import { Heading, Text } from '../../atoms';

const meta: Meta<typeof AppShell> = {
  title: 'Templates/AppShell',
  component: AppShell,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The frame every desk-based screen sits in: skip link, banner, primary navigation, content. The header is sticky, and the scroll container reserves its height so a focused element is never left underneath it (WCAG 2.2 SC 2.4.11).',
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
type Story = StoryObj<typeof AppShell>;

const navEntries = [
  { to: '/admin', label: 'Active deliveries', icon: 'parcel' as const },
  { to: '/admin/new', label: 'New booking', icon: 'plus' as const },
  { to: '/admin/routes', label: 'Routes', icon: 'route' as const },
  { to: '/admin/users', label: 'Users', icon: 'users' as const },
];

export const Default: Story = {
  args: {
    navEntries,
    currentPath: '/admin',
    userName: 'Priya Ellis',
    roleLabel: 'Administrator',
    children: (
      <section>
        <Heading level={1}>Active deliveries</Heading>
        <Text as="p" tone="muted">
          The page renders here. Everything around it comes from the shell.
        </Text>
      </section>
    ),
  },
};
