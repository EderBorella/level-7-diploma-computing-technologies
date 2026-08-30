import type { Meta, StoryObj } from '@storybook/react-vite';
import { Heading } from './Heading';

const meta: Meta<typeof Heading> = {
  title: 'Atoms/Heading',
  component: Heading,
  parameters: {
    docs: {
      description: {
        component:
          'A section heading. The level sets the document outline that screen reader users navigate by; the optional size changes only how large it looks, so a page can stay correctly structured without every heading shouting.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Heading>;

export const PageTitle: Story = { args: { level: 1, children: 'Today\u2019s deliveries' } };
export const Section: Story = { args: { level: 2, children: 'Open exceptions' } };
export const Subsection: Story = { args: { level: 3, children: 'Route RT-014, Reading south' } };
export const Minor: Story = { args: { level: 4, children: 'Collection address' } };
export const SizeOverride: Story = {
  parameters: {
    docs: {
      description: {
        story: 'A level 2 heading kept small, so the outline stays correct inside a compact panel.',
      },
    },
  },
  args: { level: 2, size: 'lg', children: 'Parcels on this order' },
};
