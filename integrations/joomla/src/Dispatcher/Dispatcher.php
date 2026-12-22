<?php

declare(strict_types=1);

namespace KumoHQ\Module\RecipeVisualizer\Site\Dispatcher;

defined('_JEXEC') or die;

use Joomla\CMS\Dispatcher\AbstractModuleDispatcher;
use Joomla\CMS\Document\HtmlDocument;

final class Dispatcher extends AbstractModuleDispatcher
{
    protected function getLayoutData()
    {
        $data = parent::getLayoutData();
        $recipe = trim((string) $data['params']->get('recipe_url', ''));
        $display = trim((string) $data['params']->get('display_url', ''));
        $document = $this->getApplication()->getDocument();

        // Never fetch the source from Joomla's server.
        if (!$document instanceof HtmlDocument || !self::isHttpsUrl($recipe)
            || ($display !== '' && !self::isHttpsUrl($display))) {
            return false;
        }

        $assets = $document->getWebAssetManager();
        if (!$assets->assetExists('script', 'mod_recipe_visualizer.viewer')) {
            $assets->registerScript(
                'mod_recipe_visualizer.viewer',
                'https://cdn.jsdelivr.net/npm/@kumo-hq/recipe-visualizer@0.1.20/recipe-visualizer-element.js',
                [],
                ['type' => 'module']
            );
        }
        $assets->useScript('mod_recipe_visualizer.viewer');

        $data['recipeUrl'] = $recipe;
        $data['displayUrl'] = $display;
        return $data;
    }

    private static function isHttpsUrl(string $url): bool
    {
        if (strlen($url) > 2048 || preg_match('/[\x00-\x20\x7f\\\\]/', $url) || !filter_var($url, FILTER_VALIDATE_URL)) {
            return false;
        }
        $parts = parse_url($url);
        return is_array($parts)
            && strtolower($parts['scheme'] ?? '') === 'https'
            && !empty($parts['host'])
            && !array_key_exists('user', $parts)
            && !array_key_exists('pass', $parts)
            && !array_key_exists('fragment', $parts);
    }
}
