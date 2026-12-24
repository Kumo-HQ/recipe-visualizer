<?php

declare(strict_types=1);

// Lightweight adapter checks; this is not a booted Joomla integration test.
namespace Joomla\CMS\Dispatcher {
    abstract class AbstractModuleDispatcher
    {
        public function __construct(private object $application, private array $params) {}
        protected function getLayoutData() { return ['params' => new \Params($this->params)]; }
        protected function getApplication(): object { return $this->application; }
    }
}

namespace Joomla\CMS\Document {
    class HtmlDocument
    {
        public function __construct(private object $assets) {}
        public function getWebAssetManager(): object { return $this->assets; }
    }
}

namespace {
    use Joomla\CMS\Document\HtmlDocument;
    use KumoHQ\Module\RecipeVisualizer\Site\Dispatcher\Dispatcher;

    define('_JEXEC', 1);
    require __DIR__ . '/../src/Dispatcher/Dispatcher.php';

    class Params
    {
        public function __construct(private array $values) {}
        public function get(string $key, string $fallback): string { return $this->values[$key] ?? $fallback; }
    }

    function check(bool $condition, string $label): void
    {
        if (!$condition) {
            throw new \RuntimeException($label);
        }
    }

    function render(object $assets, array $params): string
    {
        $app = new class ($assets) {
            public function __construct(private object $assets) {}
            public function getDocument(): HtmlDocument { return new HtmlDocument($this->assets); }
        };
        $data = (new \ReflectionMethod(Dispatcher::class, 'getLayoutData'))->invoke(new Dispatcher($app, $params));
        if ($data === false) {
            return '';
        }
        ob_start();
        extract($data);
        require __DIR__ . '/../tmpl/default.php';
        return (string) ob_get_clean();
    }

    $assets = new class {
        public int $registrations = 0;
        public function assetExists(string $type, string $name): bool { return $this->registrations > 0; }
        public function registerScript(string $name, string $url, array $options, array $attributes): void
        {
            check($attributes['type'] === 'module', 'Use a browser module');
            check(str_contains($url, '@latest/recipe-visualizer-element.js'), 'Use latest CDN shared viewer');
            $this->registrations++;
        }
        public function useScript(string $name): void {}
    };

    $url = 'https://recipes.example/recipe.json?a=1&b=2';
    $result = render($assets, ['recipe_url' => $url]);
    check(str_contains($result, 'recipe-src="https://recipes.example/recipe.json?a=1&amp;b=2"'), 'Escape URL attributes');
    check(!str_contains($result, 'display-src'), 'Omit missing display URL');
    $result = render($assets, ['recipe_url' => $url, 'display_url' => 'https://recipes.example/display.json']);
    check(str_contains($result, 'display-src="https://recipes.example/display.json"'), 'Keep display URL separate');
    check($assets->registrations === 1, 'Register viewer asset once across instances');

    foreach (['', '//example.org/x', 'http://example.org/x', 'javascript:alert(1)', 'https://user@example.org/x', 'https://example.org/x#frag', 'https://example.org/bad\path'] as $bad) {
        check(render($assets, ['recipe_url' => $bad]) === '', 'Reject invalid recipe source: ' . $bad);
    }
    check(render($assets, ['recipe_url' => $url, 'display_url' => '/local']) === '', 'Reject a non-HTTPS display source');
    echo "Joomla adapter checks passed\n";
}
