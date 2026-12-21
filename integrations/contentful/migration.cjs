// Run via the documented Contentful migration CLI against a test environment first.
module.exports = function migration(migrate) {
  const model = migrate.createContentType('recipeVisualizer', {
    name: 'Recipe Visualizer',
    description: 'Interactive recipe with separately hosted recipe and display JSON.',
    displayField: 'title',
  });
  model.createField('title', {name: 'Caption', type: 'Symbol', required: true});
  const validateHttps = [{regexp: {pattern: '^https://', flags: 'i'}, message: 'Enter a public HTTPS URL'}];
  model.createField('recipeUrl', {name: 'Public recipe JSON URL', type: 'Symbol', required: true, validations: validateHttps});
  model.createField('displayUrl', {name: 'Public display JSON URL (optional)', type: 'Symbol', validations: validateHttps});
};
