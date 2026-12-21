import React, {useEffect, useState} from 'react';

const serialize = value => value === undefined ? undefined : JSON.stringify(value);

// Keep the web component import in a browser-only effect; Docusaurus pre-renders MDX.
export default function RecipeVisualizer({recipe, recipeSrc, display, displaySrc}) {
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let mounted = true;
    import('@kumo-hq/recipe-visualizer/web-component').catch(() => {
      if (mounted) setFailed(true);
    });
    return () => {mounted = false;};
  }, []);

  if ((recipe === undefined) === (recipeSrc === undefined)) {
    throw new Error('Provide exactly one of recipe or recipeSrc.');
  }
  if (display !== undefined && displaySrc !== undefined) {
    throw new Error('Provide only one of display or displaySrc.');
  }
  return (
    <>
      {failed ? <p role="alert">Unable to load Recipe Visualizer.</p> : (
        <recipe-visualizer
          recipe={serialize(recipe)}
          recipe-src={recipeSrc}
          display={serialize(display)}
          display-src={displaySrc}
        />
      )}
      <noscript>Enable JavaScript to use the interactive recipe.</noscript>
    </>
  );
}
