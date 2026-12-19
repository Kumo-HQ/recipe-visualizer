<?php
/**
 * Plugin Name: Recipe Visualizer
 * Description: Interactive recipe graphs, tables and Gantt charts from separate recipe and display JSON.
 * Version: 0.1.0
 * Requires at least: 6.3
 * Requires PHP: 7.4
 * Author: Kumo HQ
 * License: MIT
 * License URI: https://opensource.org/license/mit/
 * Text Domain: recipe-visualizer
 */
if ( ! defined( 'ABSPATH' ) ) { exit; }
define( 'KUMO_RV_VERSION', '0.1.0' );

function kumo_rv_register() {
    wp_register_script( 'kumo-rv-runtime', plugins_url( 'assets/runtime.js', __FILE__ ), array(), KUMO_RV_VERSION, true );
    wp_register_script( 'kumo-rv-editor', plugins_url( 'assets/editor.js', __FILE__ ), array( 'kumo-rv-runtime', 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-i18n' ), KUMO_RV_VERSION, true );
    wp_register_script( 'kumo-rv-view', plugins_url( 'assets/view.js', __FILE__ ), array( 'kumo-rv-runtime' ), KUMO_RV_VERSION, true );
    wp_register_style( 'kumo-rv-style', plugins_url( 'assets/style.css', __FILE__ ), array(), KUMO_RV_VERSION );
    register_block_type( __DIR__, array( 'render_callback' => 'kumo_rv_render_block' ) );
    add_shortcode( 'recipe_visualizer', 'kumo_rv_shortcode' );
}
add_action( 'init', 'kumo_rv_register' );

function kumo_rv_markup( $attributes, $wrapper = '' ) {
    $recipe = isset( $attributes['recipeJSON'] ) && is_string( $attributes['recipeJSON'] ) ? $attributes['recipeJSON'] : '';
    $display = isset( $attributes['displayJSON'] ) && is_string( $attributes['displayJSON'] ) ? $attributes['displayJSON'] : '{}';
    if ( strlen( $recipe ) + strlen( $display ) > 1048576 || '' === $recipe ) { return ''; }
    $data = json_decode( $recipe, true );
    if ( ! is_array( $data ) || ! isset( $data['title'], $data['ingredients'], $data['actions'], $data['final'] ) || ! is_string( $data['title'] ) ) { return ''; }
    $settings = json_decode( $display, true );
    if ( ! is_array( $settings ) || ( isset( $settings['controls'] ) && ! is_array( $settings['controls'] ) ) ) { return ''; }
    $title = ! isset( $settings['controls']['title'] ) || false !== $settings['controls']['title'] ? '<h3>' . esc_html( $data['title'] ) . '</h3>' : '';
    $external = isset( $attributes['externalArtwork'] ) && true === $attributes['externalArtwork'];
    wp_enqueue_script( 'kumo-rv-view' );
    wp_enqueue_style( 'kumo-rv-style' );
    return '<div ' . $wrapper . '><div class="kumo-rv-host" data-kumo-rv data-recipe="' . esc_attr( $recipe ) . '" data-display="' . esc_attr( $display ) . '" data-external-artwork="' . ( $external ? 'true' : 'false' ) . '">' . $title . '<noscript>' . esc_html__( 'Enable JavaScript to view the interactive recipe.', 'recipe-visualizer' ) . '</noscript></div></div>';
}
function kumo_rv_render_block( $attributes ) {
    return kumo_rv_markup( $attributes, get_block_wrapper_attributes() );
}
function kumo_rv_find_blocks( $blocks, &$found ) {
    foreach ( $blocks as $block ) {
        if ( isset( $block['blockName'] ) && 'kumo-hq/recipe-visualizer' === $block['blockName'] ) { $found[] = $block['attrs'] ?? array(); }
        if ( ! empty( $block['innerBlocks'] ) ) { kumo_rv_find_blocks( $block['innerBlocks'], $found ); }
    }
}
// Reference a block from an existing published public post; never expose private/password-protected posts.
function kumo_rv_shortcode( $attributes ) {
    $args = shortcode_atts( array( 'post_id' => 0, 'index' => 0 ), $attributes, 'recipe_visualizer' );
    $post = get_post( absint( $args['post_id'] ) );
    if ( ! $post || 'publish' !== $post->post_status || ! is_post_publicly_viewable( $post ) || '' !== $post->post_password ) { return ''; }
    $found = array();
    kumo_rv_find_blocks( parse_blocks( $post->post_content ), $found );
    $index = absint( $args['index'] );
    return isset( $found[$index] ) ? kumo_rv_markup( $found[$index], 'class="wp-block-kumo-hq-recipe-visualizer"' ) : '';
}
