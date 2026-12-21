import { createComponent, createIntegration } from '@gitbook/runtime';
import { recipeViewerUrl } from './normalize.mjs';

const recipeBlock = createComponent<{ url?: string }>({
  componentId: 'recipe-visualizer',
  async action(element, action) {
    if (action.action !== '@link.unfurl') return element;
    return { props: { url: recipeViewerUrl(action.url) ?? undefined } };
  },
  async render(element) {
    const url = recipeViewerUrl(element.props.url);
    if (!url) {
      return <block><text>Paste a Recipe Visualizer hosted link with a public HTTPS recipe JSON source.</text></block>;
    }
    return <block><webframe source={{ url }} /></block>;
  },
});

export default createIntegration({ components: [recipeBlock] });
