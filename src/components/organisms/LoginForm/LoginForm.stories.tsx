import type { Meta, StoryObj } from '@storybook/react-vite';
import { buildSeed } from '../../../data/seed';
import { LoginForm } from './LoginForm';

const { users } = buildSeed();

const meta: Meta<typeof LoginForm> = {
  title: 'Organisms/LoginForm',
  component: LoginForm,
  decorators: [
    Story => (
      <div style={{ maxInlineSize: '34rem' }}>
        <Story />
      </div>
    ),
  ],
  parameters: {
    docs: {
      description: {
        component:
          'The way into the prototype. Pick a role and it signs you in as the demo user for it. The password field is a prop so the screen is honest about what a real sign-in would look like, and the note beneath says plainly that nothing is checked and nothing is stored.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof LoginForm>;

export const Default: Story = {
  args: { users, onSignIn: () => {} },
};

export const StartingAsDriver: Story = {
  args: { users, onSignIn: () => {}, defaultRole: 'driver' },
};
