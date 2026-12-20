import { extensions } from '@wix/custom-extensions'

export default extensions.customElement({
  id: '78dea14e-23b3-4a8a-9547-6cf1af9ecd5e',
  name: "Recipe Visualizer",
  width: {
    defaultWidth: 640,
    allowStretch: true
  },
  height: {
    defaultHeight: 600
  },
  installation: {
    autoAdd: false
  },
  presets: [
    {
      id: 'f815c829-7100-4a73-a165-5468c3ccde25',
      name: 'default',
      thumbnailUrl: '{{BASE_URL}}/recipe-visualizer-thumbnail.png',
    },
  ],
  tagName: 'wix-recipe-visualizer',
  element: './extensions/site/widgets/recipe-visualizer/recipe-visualizer.tsx',
  settings: './extensions/site/widgets/recipe-visualizer/recipe-visualizer.panel.tsx',
});
