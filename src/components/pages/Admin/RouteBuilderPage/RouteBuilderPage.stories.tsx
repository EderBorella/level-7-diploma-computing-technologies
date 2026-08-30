import type { Meta, StoryObj } from '@storybook/react-vite';
import { MemoryRouter } from 'react-router-dom';
import { StoreProvider } from '../../../../store/storeContext';
import { RouteBuilderPage } from './RouteBuilderPage';

const meta: Meta<typeof RouteBuilderPage> = {
  title: 'Pages/Admin/RouteBuilderPage',
  component: RouteBuilderPage,
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Organising the day’s runs, stop by stop. Reordering is by Move up and Move down only, no drag interaction exists on this screen, so WCAG 2.2 SC 2.5.7 is met by construction, and focus stays on a real control after every move. Traces UR-09 / SR-09.',
      },
    },
  },
  decorators: [
    Story => (
      <StoreProvider>
        <MemoryRouter initialEntries={['/admin/routes']}>
          <Story />
        </MemoryRouter>
      </StoreProvider>
    ),
  ],
};
export default meta;
type Story = StoryObj<typeof RouteBuilderPage>;

export const Default: Story = {
  parameters: {
    docs: {
      description: {
        story: [
          '**Purpose.** Puts the stops on one run into the order they will be worked, with the area the run covers alongside.',
          '',
          '**Links to.** Nothing else, organising a run is finished here. The run being organised is chosen from the dropdown on the screen itself.',
          '**Linked from.** The "Routes" entry in the primary navigation.',
          '',
          '**Click path.** /admin → Routes → Move up or Move down → Save the stop order. 1 click to reach the screen, 3 to reorder and save.',
        ].join('\n'),
      },
    },
  },
};
