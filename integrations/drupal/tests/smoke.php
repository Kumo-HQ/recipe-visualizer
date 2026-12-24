<?php

declare(strict_types=1);

// Lightweight adapter checks; this is not a booted Drupal integration test.
namespace Drupal\Core\Block {
  class BlockBase {
    public function __construct(protected array $configuration) {}
  }
}

namespace {
  use Drupal\recipe_visualizer\Plugin\Block\RecipeVisualizerBlock;

  require __DIR__ . '/../src/Plugin/Block/RecipeVisualizerBlock.php';

  function check(bool $condition, string $label): void {
    if (!$condition) {
      throw new \RuntimeException($label);
    }
  }

  $url = 'https://recipes.example/recipe.json?a=1&b=2';
  $block = new RecipeVisualizerBlock(['recipe_url' => $url, 'display_url' => '']);
  $result = $block->build();
  check($result['#context'] === ['recipe' => $url, 'display' => ''], 'Pass source separately into the autoescaped template');
  check($result['#attached']['library'] === ['recipe_visualizer/viewer'], 'Attach the latest CDN renderer');
  $block = new RecipeVisualizerBlock(['recipe_url' => $url, 'display_url' => 'https://recipes.example/display.json']);
  check($block->build()['#context']['display'] === 'https://recipes.example/display.json', 'Keep optional display source separate');
  foreach (['', '//example.org/x', 'http://example.org/x', 'javascript:alert(1)', 'https://user@example.org/x', 'https://example.org/x#frag', "https://example.org/x\n"] as $bad) {
    $block = new RecipeVisualizerBlock(['recipe_url' => $bad, 'display_url' => '']);
    check($block->build() === [], 'Reject invalid recipe source: ' . $bad);
  }
  $block = new RecipeVisualizerBlock(['recipe_url' => $url, 'display_url' => '/local']);
  check($block->build() === [], 'Reject a non-HTTPS display source');
  echo "Drupal adapter checks passed\n";
}
