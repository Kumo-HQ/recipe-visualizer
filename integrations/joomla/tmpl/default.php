<?php

declare(strict_types=1);

defined('_JEXEC') or die;

$escape = static fn (string $value): string => htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');

?>
<recipe-visualizer recipe-src="<?= $escape($recipeUrl) ?>"<?php if ($displayUrl !== '') : ?> display-src="<?= $escape($displayUrl) ?>"<?php endif; ?>></recipe-visualizer>
