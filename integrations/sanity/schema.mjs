import {defineField, defineType} from 'sanity';

export const recipeVisualizer = defineType({
  name: 'recipeVisualizer', title: 'Recipe Visualizer', type: 'object',
  fields: [
    defineField({name: 'title', title: 'Caption', type: 'string', validation: (rule) => rule.required()}),
    defineField({name: 'recipeUrl', title: 'Public recipe JSON URL', type: 'url',
      validation: (rule) => rule.required().uri({scheme: ['https']})}),
    defineField({name: 'displayUrl', title: 'Public display JSON URL (optional)', type: 'url',
      validation: (rule) => rule.uri({scheme: ['https']})}),
  ],
  preview: {
    select: {title: 'title', recipeUrl: 'recipeUrl'},
    prepare({title, recipeUrl}) {
      return {title: title || 'Recipe Visualizer', subtitle: recipeUrl || 'Add a recipe JSON URL'};
    },
  },
});
