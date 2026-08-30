import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, userEvent, within } from 'storybook/test';
import { Text } from '../../atoms';
import { Tabs } from './Tabs';

const orderTabs = [
  {
    id: 'summary',
    label: 'Summary',
    icon: 'parcel' as const,
    content: <Text>Two parcels, 6.4 kg in total, due by 16:00 on 28/08/2026.</Text>,
  },
  {
    id: 'history',
    label: 'History',
    icon: 'clock' as const,
    content: <Text>Booked 26/08, collected 27/08, out for delivery since 08:12 today.</Text>,
  },
  {
    id: 'exceptions',
    label: 'Exceptions',
    icon: 'alert' as const,
    content: <Text>One exception raised: access blocked at the loading bay.</Text>,
  },
];

const meta: Meta<typeof Tabs> = {
  title: 'Molecules/Tabs',
  component: Tabs,
  parameters: {
    docs: {
      description: {
        component:
          'Several panels sharing one space. Only the open tab is in the tab order; the left and right arrow keys move between the tabs, which is the behaviour a screen reader announces when you land on a tab strip.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Tabs>;

export const Default: Story = {
  args: { label: 'Order detail', tabs: orderTabs },
};

export const SecondTabOpen: Story = {
  args: { label: 'Order detail', tabs: orderTabs, defaultValue: 'history' },
};

export const WithoutIcons: Story = {
  args: {
    label: 'Round detail',
    tabs: orderTabs.map(({ id, label, content }) => ({ id, label, content })),
  },
};

export const ArrowKeyNavigation: Story = {
  args: { label: 'Order detail', tabs: orderTabs },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const summary = canvas.getByRole('tab', { name: 'Summary' });
    const history = canvas.getByRole('tab', { name: 'History' });

    summary.focus();
    await expect(summary).toHaveAttribute('aria-selected', 'true');
    await expect(history).toHaveAttribute('tabindex', '-1');

    await userEvent.keyboard('{ArrowRight}');
    await expect(history).toHaveAttribute('aria-selected', 'true');
    await expect(history).toHaveFocus();

    await userEvent.keyboard('{ArrowLeft}');
    await expect(summary).toHaveAttribute('aria-selected', 'true');
    await expect(summary).toHaveFocus();
  },
};
