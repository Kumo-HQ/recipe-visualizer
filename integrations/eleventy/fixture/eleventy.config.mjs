import recipeVisualizer from '../recipe-visualizer.mjs';
export default function (eleventyConfig) {
  eleventyConfig.addPlugin(recipeVisualizer);
  eleventyConfig.addPassthroughCopy({ 'src/recipes': 'recipes' });
  return { dir: { input: 'src' } };
}
