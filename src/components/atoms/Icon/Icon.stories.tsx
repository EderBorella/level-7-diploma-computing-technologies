import type { Meta, StoryObj } from '@storybook/react-vite';
import { Icon } from './Icon';
import { iconNames } from './icons';

const meta: Meta<typeof Icon> = {
  title: 'Atoms/Icon',
  component: Icon,
  parameters: {
    docs: {
      description: {
        component:
          'A decorative glyph drawn in the current text colour. Icons are always hidden from screen readers, so they only ever sit beside a visible label. In wireframe mode each icon becomes a plain bordered square, because wireframes suppress imagery.',
      },
    },
  },
};
export default meta;
type Story = StoryObj<typeof Icon>;

export const Parcel: Story = { args: { name: 'parcel' } };
export const Small: Story = { args: { name: 'van', size: 'sm' } };
export const Large: Story = { args: { name: 'route', size: 'lg' } };

export const WholeSet: Story = {
  parameters: {
    docs: { description: { story: 'Every glyph in the set, each shown with the name used in code.' } },
  },
  render: () => (
    <ul
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(9rem, 1fr))',
        gap: 'var(--s-4)',
        listStyle: 'none',
        margin: 0,
        padding: 0,
      }}
    >
      {iconNames.map(name => (
        <li key={name} style={{ display: 'flex', alignItems: 'center', gap: 'var(--s-2)' }}>
          <Icon name={name} />
          <span style={{ fontSize: 'var(--fs-sm)', fontFamily: 'var(--ff-mono)' }}>{name}</span>
        </li>
      ))}
    </ul>
  ),
};
