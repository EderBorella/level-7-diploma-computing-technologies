import type { Preview, Decorator } from '@storybook/react-vite';
import { FidelityProvider } from '../src/fidelity/fidelityContext';
import { MotionProvider, type MotionState } from '../src/motion/motionContext';
import type { Fidelity } from '../src/tokens/tokens';
import '../src/styles/global.css';

const withFidelity: Decorator = (Story, ctx) => (
  <FidelityProvider fidelity={ctx.globals.fidelity as Fidelity}>
    <Story />
  </FidelityProvider>
);

const withMotion: Decorator = (Story, ctx) => (
  <MotionProvider state={ctx.globals.motion as MotionState}>
    <Story />
  </MotionProvider>
);

const preview: Preview = {
  decorators: [withMotion, withFidelity],
  globalTypes: {
    fidelity: {
      description: 'Visual fidelity',
      defaultValue: 'prototype',
      toolbar: {
        title: 'Fidelity',
        icon: 'paintbrush',
        items: [
          { value: 'prototype', title: 'Prototype', right: 'full styling' },
          { value: 'wireframe', title: 'Wireframe', right: 'greyscale, annotated' },
        ],
        dynamicTitle: true,
      },
    },
    motion: {
      description: 'Driver vehicle state',
      defaultValue: 'stationary',
      toolbar: {
        title: 'Motion state',
        icon: 'car',
        items: [
          { value: 'stationary', title: 'Stationary', right: 'controls enabled' },
          { value: 'in-motion', title: 'In motion', right: 'summary only' },
        ],
        dynamicTitle: true,
      },
    },
  },
  parameters: {
    controls: { matchers: { color: /(background|color)$/i, date: /Date$/i } },
    a11y: { test: 'error' },
  },
};

export default preview;
