<?php

declare(strict_types=1);

namespace Drupal\recipe_visualizer\Plugin\Block;

use Drupal\Core\Block\Attribute\Block;
use Drupal\Core\Block\BlockBase;
use Drupal\Core\Form\FormStateInterface;
use Drupal\Core\StringTranslation\TranslatableMarkup;

/**
 * Places the shared Recipe Visualizer on a Drupal page.
 */
#[Block(
  id: 'recipe_visualizer',
  admin_label: new TranslatableMarkup('Recipe Visualizer'),
  category: new TranslatableMarkup('Media'),
)]
final class RecipeVisualizerBlock extends BlockBase {

  public function defaultConfiguration(): array {
    return ['recipe_url' => '', 'display_url' => ''] + parent::defaultConfiguration();
  }

  public function blockForm($form, FormStateInterface $form_state): array {
    foreach (['recipe_url' => $this->t('Recipe JSON URL'), 'display_url' => $this->t('Display JSON URL')] as $key => $label) {
      $form[$key] = [
        '#type' => 'url',
        '#title' => $label,
        '#required' => $key === 'recipe_url',
        '#maxlength' => 2048,
        '#default_value' => $this->configuration[$key],
        '#description' => $this->t('Public HTTPS URL. Do not include credentials or private recipe data.'),
      ];
    }
    return $form;
  }

  public function blockValidate($form, FormStateInterface $form_state): void {
    foreach (['recipe_url', 'display_url'] as $key) {
      $url = trim((string) $form_state->getValue($key));
      if (($url !== '' || $key === 'recipe_url') && !self::isHttpsUrl($url)) {
        $form_state->setError($form[$key], $this->t('Enter an absolute HTTPS URL without credentials or a fragment.'));
      }
    }
  }

  public function blockSubmit($form, FormStateInterface $form_state): void {
    foreach (['recipe_url', 'display_url'] as $key) {
      $this->configuration[$key] = trim((string) $form_state->getValue($key));
    }
  }

  public function build(): array {
    $recipe = $this->configuration['recipe_url'];
    $display = $this->configuration['display_url'];
    if (!self::isHttpsUrl($recipe) || ($display !== '' && !self::isHttpsUrl($display))) {
      return [];
    }

    // All external JSON is fetched by the browser, never by Drupal's server.
    return [
      '#type' => 'inline_template',
      '#template' => '<recipe-visualizer recipe-src="{{ recipe }}"{% if display %} display-src="{{ display }}"{% endif %}></recipe-visualizer>',
      '#context' => ['recipe' => $recipe, 'display' => $display],
      '#attached' => ['library' => ['recipe_visualizer/viewer']],
    ];
  }

  private static function isHttpsUrl(string $url): bool {
    if (strlen($url) > 2048 || preg_match('/[\x00-\x20\x7f\\\\]/', $url) || !filter_var($url, FILTER_VALIDATE_URL)) {
      return FALSE;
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
