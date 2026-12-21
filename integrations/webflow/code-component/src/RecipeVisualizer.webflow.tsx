import {declareComponent} from '@webflow/react';
import {props} from '@webflow/data-types';
import {RecipeVisualizer} from './RecipeVisualizer';
import {viewOptions, colorOptions} from './settings.mjs';

export default declareComponent(RecipeVisualizer, {
  name: 'Recipe Visualizer',
  description: 'Show an interactive recipe from a public HTTPS JSON URL.',
  group: 'Recipe Visualizer',
  props: {
    recipeUrl: props.Text({name:'Recipe JSON URL', defaultValue:''}),
    displayUrl: props.Text({name:'Display JSON URL (optional)', defaultValue:''}),
    initialView: props.Variant({name:'Initial view', options:viewOptions, defaultValue:viewOptions[0]}),
    colorScheme: props.Variant({name:'Color scheme', options:colorOptions, defaultValue:colorOptions[0]})
  }
});
