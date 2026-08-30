import type { Meta, StoryObj } from '@storybook/react-vite';
import { expect, within } from 'storybook/test';
import { MAP_ATTRIBUTION, MapPanel } from './MapPanel';

const meta: Meta<typeof MapPanel> = {
  title: 'Molecules/MapPanel',
  component: MapPanel,
  parameters: {
    docs: {
      description: {
        component:
          'A static map picture. The prototype makes no network calls, so these are prepared images rather than a live map. Every one of them carries its attribution underneath, in both fidelities, that is a condition of the tile licence, not a styling choice.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof MapPanel>;

export const LondonOverview: Story = {
  args: {
    image: 'london-overview',
    alt: 'South-west London, with the depot at Chessington and the delivery area around Kingston.',
  },
};

export const DeliveryZone: Story = {
  args: {
    image: 'delivery-zone',
    alt: 'The Kingston upon Thames delivery zone covered by round RTE-2026-0142.',
    caption: 'Round RTE-2026-0142, 18 stops',
  },
};

export const StopCloseup: Story = {
  args: {
    image: 'stop-closeup',
    alt: 'Street-level view of Cranmer Road, with the delivery point at number 14.',
    caption: 'Stop 6: 14 Cranmer Road, KT2 6HZ',
  },
};

export const AttributionAlwaysShows: Story = {
  args: {
    image: 'delivery-zone',
    alt: 'The Kingston upon Thames delivery zone covered by round RTE-2026-0142.',
  },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText(MAP_ATTRIBUTION)).toBeVisible();
  },
};
