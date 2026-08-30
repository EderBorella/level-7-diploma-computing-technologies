import type { Meta, StoryObj } from '@storybook/react-vite';
import { AppHeader } from './AppHeader';

const meta: Meta<typeof AppHeader> = {
  title: 'Organisms/AppHeader',
  component: AppHeader,
  parameters: {
    docs: {
      description: {
        component:
          'The banner across the top of every signed-in screen. It names the operator, says who is signed in, and carries the two controls the walkthrough needs: switch role, and put the demo data back to how it started.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof AppHeader>;

export const SignedIn: Story = {
  args: {
    userName: 'Tomasz Rowntree',
    roleLabel: 'Administrator',
    onSignOut: () => {},
  },
};

/** Nobody signed in yet: the banner still names the operator. */
export const SignedOut: Story = {
  args: {},
};

export const NobodySignedIn: Story = { args: {} };
