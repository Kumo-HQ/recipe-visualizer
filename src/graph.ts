import type {ComputedRecipe} from './core';
import {renderGraph} from './timeline-graph';
export async function graph(model:ComputedRecipe){return renderGraph(model,false);}
