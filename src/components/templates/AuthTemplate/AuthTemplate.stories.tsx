import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { AuthTemplate } from './AuthTemplate';
import { Heading, Text } from '../../atoms';

const meta: Meta<typeof AuthTemplate> = {
  title: 'Templates/AuthTemplate',
  component: AuthTemplate,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The frame for the way in. One centred card, no navigation and no identity, but the skip link is still the first thing in the document, so the first Tab behaves the same here as everywhere else.',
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
type Story = StoryObj<typeof AuthTemplate>;

export const Default: Story = {
  args: {
    children: (
      <>
        <Heading level={1} size="2xl">
          Sign in
        </Heading>
        <Text as="p" tone="muted">
          The login form sits here. This story shows the frame around it.
        </Text>
      </>
    ),
  },
};
