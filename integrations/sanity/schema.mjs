import {defineField, defineType} from 'sanity';
import {publicSource} from './render.mjs';

const httpsOnly = {scheme: ['https'], allowRelative: false, allowCredentials: false};
const sourceError = 'Use a public HTTPS JSON URL without credentials';
export const recipeVisualizer = defineType({
  name: 'recipeVisualizer', title: 'Recipe Visualizer', type: 'object',
  fields: [
    defineField({name: 'title', title: 'Caption', type: 'string', validation: (rule) => rule.required().custom(v => typeof v === 'string' && v.trim() ? true : 'Enter a nonblank caption')}),
    defineField({name: 'recipeUrl', title: 'Public recipe JSON URL', type: 'url',
      validation: (rule) => rule.required().uri(httpsOnly).custom(v => publicSource(v) ? true : sourceError)}),
    defineField({name: 'displayUrl', title: 'Public display JSON URL (optional)', type: 'url',
      validation: (rule) => rule.uri(httpsOnly).custom(v => v == null || v === '' || publicSource(v) ? true : sourceError)}),
  ],
  preview: {
    select: {title: 'title', recipeUrl: 'recipeUrl'},
    prepare({title, recipeUrl}) {
      return {title: title || 'Recipe Visualizer', subtitle: recipeUrl || 'Add a recipe JSON URL'};
    },
  },
});
