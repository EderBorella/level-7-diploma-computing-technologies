import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, fn, userEvent, within } from 'storybook/test';
import { SearchField } from './SearchField';

const meta: Meta<typeof SearchField> = {
  title: 'Molecules/SearchField',
  component: SearchField,
  parameters: {
    docs: {
      description: {
        component:
          'A labelled field with its own submit button, inside a search landmark so it can be jumped to directly. Pressing Enter in the field and pressing the button do exactly the same thing.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof SearchField>;

export const Default: Story = {
  args: {
    id: 'order-search',
    label: 'Search orders',
    onSearch: () => {},
  },
};

export const WithHint: Story = {
  args: {
    id: 'order-search-hint',
    label: 'Search orders',
    hint: 'Search by reference, customer name or postcode.',
    placeholder: 'FDL-2026-004821',
    onSearch: () => {},
  },
};

export const CustomButtonLabel: Story = {
  args: {
    id: 'driver-search',
    label: 'Find a driver',
    buttonLabel: 'Find driver',
    onSearch: () => {},
  },
};

export const SubmitsOnEnter: Story = {
  args: {
    id: 'order-search-enter',
    label: 'Search orders',
    onSearch: fn(),
  },
  play: async ({ canvasElement, args }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByLabelText('Search orders');
    await userEvent.type(field, 'KT2 6HZ{Enter}');
    await expect(args.onSearch).toHaveBeenCalledWith('KT2 6HZ');
  },
};
