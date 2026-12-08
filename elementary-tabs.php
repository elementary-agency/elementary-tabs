<?php
/**
 * Plugin Name:       Elementary Tabs – Responsive Tabs & Accordion for FSE
 * Plugin URI:        https://github.com/elementary-agency/elementary-tabs
 * Description:       Lightweight, FSE-native responsive Tabs and Accordion container block with independent Desktop, Tablet, and Mobile modes.
 * Version:           1.0.1
 * Requires at least: 6.4
 * Requires PHP:      7.4
 * Author:            Elementary Agency
 * Author URI:        https://elementary.com.tr
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       elementary-tabs
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! defined( 'ELEMENTARY_TABS_VERSION' ) ) {
	define( 'ELEMENTARY_TABS_VERSION', '1.0.1' );
}

/**
 * Registers the shared "Elementary" block category if not already present.
 *
 * @param array $categories Existing block categories.
 * @return array Filtered block categories.
 */
function elementary_tabs_register_block_category( array $categories ): array {
	foreach ( $categories as $category ) {
		if ( isset( $category['slug'] ) && 'elementary' === $category['slug'] ) {
			return $categories;
		}
	}

	return array_merge(
		array(
			array(
				'slug'  => 'elementary',
				'title' => __( 'Elementary', 'elementary-tabs' ),
			),
		),
		$categories
	);
}
add_filter( 'block_categories_all', 'elementary_tabs_register_block_category' );

/**
 * Dynamic passthrough callback for child Tab Item inner blocks.
 * Prevents static HTML validation mismatches across future plugin updates.
 *
 * @param array  $attributes Block attributes.
 * @param string $content    Rendered inner blocks HTML.
 * @return string Inner blocks HTML.
 */
function elementary_tabs_render_tab_item_block( array $attributes, string $content ): string {
	return $content;
}

/**
 * Registers the parent Elementary Tabs block and child Tab Item block.
 */
function elementary_tabs_register_blocks(): void {
	$build_dir = __DIR__ . '/build';

	if ( file_exists( $build_dir . '/tab-item/block.json' ) ) {
		register_block_type(
			$build_dir . '/tab-item',
			array(
				'render_callback' => 'elementary_tabs_render_tab_item_block',
			)
		);
	}

	if ( file_exists( $build_dir . '/tabs/block.json' ) ) {
		register_block_type(
			$build_dir . '/tabs',
			array(
				'skip_inner_blocks' => true,
			)
		);
	}
}
add_action( 'init', 'elementary_tabs_register_blocks' );