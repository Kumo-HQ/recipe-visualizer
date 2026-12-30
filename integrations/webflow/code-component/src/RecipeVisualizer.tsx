import {useEffect, useRef, useState} from 'react';
import type {DisplayConfig} from '@kumo-hq/recipe-visualizer';
import {overrides, publicHttps} from './settings.mjs';

export interface RecipeVisualizerProps {
  recipeUrl?: string;
  displayUrl?: string;
  initialView?: string;
  colorScheme?: string;
}

export function RecipeVisualizer({
  recipeUrl = '', displayUrl = '', initialView = '', colorScheme = ''
}: RecipeVisualizerProps) {
  const container = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState('');
  const hasRecipe = Boolean(recipeUrl.trim());

  useEffect(() => {
    const host = container.current;
    if (!host || !hasRecipe) return;
    let active = true;
    let element: HTMLElement | undefined;
    setStatus('Loading recipe…');

    async function mount(target: HTMLDivElement) {
      const source = publicHttps(recipeUrl, 'Recipe JSON URL');
      const settingsSource = displayUrl.trim() ? publicHttps(displayUrl, 'Display JSON URL') : '';
      const patch = overrides(initialView, colorScheme) as DisplayConfig;
      // Imports and network requests run only in the hydrated client, never on Webflow's server.
      const settings = settingsSource
        ? import('@kumo-hq/recipe-visualizer').then(async engine =>
            engine.mergeDisplay(await engine.loadDisplayUrl(settingsSource), patch))
        : Promise.resolve(patch);
      const [, display] = await Promise.all([
        import('@kumo-hq/recipe-visualizer/web-component'),
        settings
      ]);
      if (!active) return;
      const widget = target.ownerDocument.createElement('recipe-visualizer');
      element = widget;
      widget.setAttribute('recipe-src', source);
      widget.display = display;
      target.replaceChildren(widget);
      setStatus('');
    }

    void mount(host).catch((error: unknown) => {
      if (active) setStatus(error instanceof Error ? error.message : 'Recipe could not load.');
    });
    return () => {
      active = false;
      element?.remove();
    };
  }, [hasRecipe, recipeUrl, displayUrl, initialView, colorScheme]);

  return (
    <div style={{width:'100%', minWidth:0}}>
      <p role="status" hidden={hasRecipe && !status} style={{margin:'0 0 0.5rem'}}>
        {hasRecipe ? status : 'Set Recipe JSON URL in this component’s properties to show a recipe.'}
      </p>
      <div ref={container} />
    </div>
  );
}
