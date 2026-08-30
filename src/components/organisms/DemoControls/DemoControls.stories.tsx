import type { Meta, StoryObj } from '@storybook/react-vite';
import { DemoControls } from './DemoControls';

const IDENTITIES = [
  { value: 'usr-01', label: 'Administrator, Tomasz Brennan' },
  { value: 'usr-04', label: 'Management, Ffion Pemberton' },
  { value: 'usr-06', label: 'Supplier, Saoirse Rowntree' },
  { value: 'usr-09', label: 'Customer, Kwame Tulloch' },
  { value: 'usr-13', label: 'Driver, Aisha Whitcombe' },
];

const description = [
  '**Purpose.** The walkthrough\'s own controls, deliberately kept out of the product: switch which role you are looking around as, put the demo data back, and sign out.',
  '',
  '**Why it is not in the header.** A role switcher is something no delivered system would carry (in the real thing you are one person with one role) so leaving it in the banner implied a feature that does not exist. As a labelled select it also pushed the header onto a second line on narrow screens.',
  '',
  '**How it reads as scaffolding.** The whole component is warm, against a product palette of cool blues and greys, and the panel opens with a line saying plainly that it is not part of the product. It is pinned to the edge of the viewport, so it stays put however far the page is scrolled.',
  '',
  '**Behaviour.** A disclosure rather than a modal: it does not trap focus or block the page behind it, because it is a shortcut and not a task. Opening it moves focus into the panel; Escape closes it and hands focus back to the tab. On the driver screens it is withdrawn entirely while the vehicle is moving, along with every other control.',
].join('\n');

const meta: Meta<typeof DemoControls> = {
  title: 'Organisms/DemoControls',
  component: DemoControls,
  parameters: {
    docs: { description: { component: description } },
    layout: 'fullscreen',
  },
};
export default meta;
type Story = StoryObj<typeof DemoControls>;

/** Closed: the tab is all that shows, pinned to the edge of the viewport. */
export const Closed: Story = {
  args: {
    identities: IDENTITIES,
    currentUserId: 'usr-01',
    onSwitchIdentity: () => {},
    onReset: () => {},
    onSignOut: () => {},
  },
};

/** Without a sign out or a reset, only the identities are offered. */
export const IdentitiesOnly: Story = {
  args: {
    identities: IDENTITIES,
    currentUserId: 'usr-13',
    onSwitchIdentity: () => {},
  },
};
