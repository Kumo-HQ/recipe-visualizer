import { app } from '@wix/custom-extensions';
import recipeVisualizer from './extensions/site/widgets/recipe-visualizer/recipe-visualizer.extension.ts';

export default app().use(recipeVisualizer);
