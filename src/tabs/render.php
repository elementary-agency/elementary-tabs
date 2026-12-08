<?php
/**
 * Server-side dynamic renderer for Elementary Tabs (v1.0.1).
 * Outputs dual-trigger (Tabs nav + Accordion headers) with single-render InnerBlocks panels.
 *
 * @var array    $attributes Block attributes.
 * @var string   $content    Default block content (skipped via skip_inner_blocks).
 * @var WP_Block $block      Block instance.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

if ( ! function_exists( 'elementary_tabs_sanitize_color' ) ) {
	/**
	 * Strictly validates a CSS color value before injecting into inline custom properties.
	 *
	 * @param mixed  $raw_color Raw color attribute value.
	 * @param string $fallback  Safe default CSS color value.
	 * @return string Validated CSS color or fallback.
	 */
	function elementary_tabs_sanitize_color( $raw_color, string $fallback ): string {
		if ( ! is_string( $raw_color ) ) {
			return $fallback;
		}

		$candidate = trim( $raw_color );
		if ( '' === $candidate ) {
			return $fallback;
		}

		// 1. Safe CSS color keywords.
		$lower = strtolower( $candidate );
		if ( in_array( $lower, array( 'transparent', 'currentcolor', 'inherit' ), true ) ) {
			return ( 'currentcolor' === $lower ) ? 'currentColor' : $lower;
		}

		// 2. Standard 3-digit or 6-digit hex colors (#fff, #ffffff).
		$hex = sanitize_hex_color( $candidate );
		if ( is_string( $hex ) && '' !== $hex ) {
			return $hex;
		}

		// 3. 4-digit or 8-digit alpha hex colors (#ffff, #ffffff80).
		if ( preg_match( '/^#(?:[0-9a-fA-F]{4}|[0-9a-fA-F]{8})$/D', $candidate ) ) {
			return $candidate;
		}

		// 4. Functional rgb()/rgba() and hsl()/hsla() (comma or modern space/slash syntax).
		$rgb_comma = '/^rgba?\(\s*\d{1,3}%?\s*,\s*\d{1,3}%?\s*,\s*\d{1,3}%?(?:\s*,\s*(?:0(?:\.\d+)?|1(?:\.0+)?|\.\d+|\d{1,3}%))?\s*\)$/iD';
		$rgb_space = '/^rgba?\(\s*\d{1,3}%?\s+\d{1,3}%?\s+\d{1,3}%?(?:\s*\/\s*(?:0(?:\.\d+)?|1(?:\.0+)?|\.\d+|\d{1,3}%))?\s*\)$/iD';
		$hsl_comma = '/^hsla?\(\s*\d{1,3}(?:\.\d+)?(?:deg|rad|grad|turn)?\s*,\s*\d{1,3}(?:\.\d+)?%\s*,\s*\d{1,3}(?:\.\d+)?%(?:\s*,\s*(?:0(?:\.\d+)?|1(?:\.0+)?|\.\d+|\d{1,3}%))?\s*\)$/iD';
		$hsl_space = '/^hsla?\(\s*\d{1,3}(?:\.\d+)?(?:deg|rad|grad|turn)?\s+\d{1,3}(?:\.\d+)?%\s+\d{1,3}(?:\.\d+)?%(?:\s*\/\s*(?:0(?:\.\d+)?|1(?:\.0+)?|\.\d+|\d{1,3}%))?\s*\)$/iD';

		if (
			preg_match( $rgb_comma, $candidate ) ||
			preg_match( $rgb_space, $candidate ) ||
			preg_match( $hsl_comma, $candidate ) ||
			preg_match( $hsl_space, $candidate )
		) {
			return $candidate;
		}

		// 5. WordPress / FSE theme custom property references: var(--wp--preset--color--slug).
		if ( preg_match( '/^var\(\s*--[a-zA-Z0-9_-]+(?:\s*,\s*(?:#[0-9a-fA-F]{3,8}|transparent|currentColor|inherit))?\s*\)$/iD', $candidate ) ) {
			return $candidate;
		}

		return $fallback;
	}
}

if ( ! function_exists( 'elementary_tabs_build_scoped_color_css' ) ) {
	/**
	 * Builds high-specificity scoped CSS rules for an individual block instance's
	 * already-sanitized tab and accordion text/icon colors.
	 *
	 * @param string $instance_uid Sanitized unique block instance identifier.
	 * @param array  $colors       Map of validated CSS color values.
	 * @return string Scoped CSS rules ready for wp_add_inline_style().
	 */
	function elementary_tabs_build_scoped_color_css( string $instance_uid, array $colors ): string {
		$safe_uid = sanitize_html_class( $instance_uid );
		if ( '' === $safe_uid ) {
			return '';
		}

		$scope           = ':is(html,#etabs-s1):is(html,#etabs-s2) .wp-block-elementary-tabs[data-etabs-uid="' . $safe_uid . '"]';
		$tab_text        = $colors['tab_text'];
		$tab_hover       = $colors['tab_hover'];
		$tab_active      = $colors['tab_active'];
		$acc_text        = $colors['acc_text'];
		$acc_hover       = $colors['acc_hover'];
		$acc_active      = $colors['acc_active'];
		$acc_icon        = $colors['acc_icon'];
		$acc_icon_active = $colors['acc_icon_active'];

		$css  = $scope . ' .etabs-nav > button.etabs-tab-btn[type="button"]:not(.is-active),';
		$css .= $scope . ' .etabs-nav > button.etabs-tab-btn[type="button"]:not(.is-active):focus,';
		$css .= $scope . ' .etabs-nav > button.etabs-tab-btn[type="button"]:not(.is-active) .etabs-tab-label,';
		$css .= $scope . ' .etabs-nav > button.etabs-tab-btn[type="button"]:not(.is-active):focus .etabs-tab-label,';
		$css .= $scope . ' .etabs-nav > button.etabs-tab-btn[type="button"]:not(.is-active) .etabs-tab-subtitle,';
		$css .= $scope . ' .etabs-nav > button.etabs-tab-btn[type="button"]:not(.is-active):focus .etabs-tab-subtitle{color:' . $tab_text . ' !important;-webkit-text-fill-color:' . $tab_text . ' !important;}';

		$css .= $scope . ' .etabs-nav > button.etabs-tab-btn[type="button"]:not(.is-active):hover,';
		$css .= $scope . ' .etabs-nav > button.etabs-tab-btn[type="button"]:not(.is-active):hover .etabs-tab-label,';
		$css .= $scope . ' .etabs-nav > button.etabs-tab-btn[type="button"]:not(.is-active):hover .etabs-tab-subtitle{color:' . $tab_hover . ' !important;-webkit-text-fill-color:' . $tab_hover . ' !important;}';

		$css .= $scope . ' .etabs-nav > button.etabs-tab-btn[type="button"].is-active,';
		$css .= $scope . ' .etabs-nav > button.etabs-tab-btn[type="button"].is-active:hover,';
		$css .= $scope . ' .etabs-nav > button.etabs-tab-btn[type="button"].is-active:focus,';
		$css .= $scope . ' .etabs-nav > button.etabs-tab-btn[type="button"].is-active .etabs-tab-label,';
		$css .= $scope . ' .etabs-nav > button.etabs-tab-btn[type="button"].is-active:hover .etabs-tab-label,';
		$css .= $scope . ' .etabs-nav > button.etabs-tab-btn[type="button"].is-active:focus .etabs-tab-label,';
		$css .= $scope . ' .etabs-nav > button.etabs-tab-btn[type="button"].is-active .etabs-tab-subtitle,';
		$css .= $scope . ' .etabs-nav > button.etabs-tab-btn[type="button"].is-active:hover .etabs-tab-subtitle,';
		$css .= $scope . ' .etabs-nav > button.etabs-tab-btn[type="button"].is-active:focus .etabs-tab-subtitle{color:' . $tab_active . ' !important;-webkit-text-fill-color:' . $tab_active . ' !important;}';

		$css .= $scope . ' .etabs-item:not(.is-acc-open) > button.etabs-acc-btn[type="button"],';
		$css .= $scope . ' .etabs-item:not(.is-acc-open) > button.etabs-acc-btn[type="button"]:focus,';
		$css .= $scope . ' .etabs-item:not(.is-acc-open) > button.etabs-acc-btn[type="button"] .etabs-acc-heading,';
		$css .= $scope . ' .etabs-item:not(.is-acc-open) > button.etabs-acc-btn[type="button"]:focus .etabs-acc-heading,';
		$css .= $scope . ' .etabs-item:not(.is-acc-open) > button.etabs-acc-btn[type="button"] .etabs-acc-title,';
		$css .= $scope . ' .etabs-item:not(.is-acc-open) > button.etabs-acc-btn[type="button"]:focus .etabs-acc-title,';
		$css .= $scope . ' .etabs-item:not(.is-acc-open) > button.etabs-acc-btn[type="button"] .etabs-acc-subtitle,';
		$css .= $scope . ' .etabs-item:not(.is-acc-open) > button.etabs-acc-btn[type="button"]:focus .etabs-acc-subtitle{color:' . $acc_text . ' !important;-webkit-text-fill-color:' . $acc_text . ' !important;}';

		$css .= $scope . ' .etabs-item:not(.is-acc-open) > button.etabs-acc-btn[type="button"]:hover,';
		$css .= $scope . ' .etabs-item:not(.is-acc-open) > button.etabs-acc-btn[type="button"]:hover .etabs-acc-heading,';
		$css .= $scope . ' .etabs-item:not(.is-acc-open) > button.etabs-acc-btn[type="button"]:hover .etabs-acc-title,';
		$css .= $scope . ' .etabs-item:not(.is-acc-open) > button.etabs-acc-btn[type="button"]:hover .etabs-acc-subtitle{color:' . $acc_hover . ' !important;-webkit-text-fill-color:' . $acc_hover . ' !important;}';

		$css .= $scope . ' .etabs-item.is-acc-open > button.etabs-acc-btn[type="button"],';
		$css .= $scope . ' .etabs-item.is-acc-open > button.etabs-acc-btn[type="button"]:hover,';
		$css .= $scope . ' .etabs-item.is-acc-open > button.etabs-acc-btn[type="button"]:focus,';
		$css .= $scope . ' .etabs-item.is-acc-open > button.etabs-acc-btn[type="button"] .etabs-acc-heading,';
		$css .= $scope . ' .etabs-item.is-acc-open > button.etabs-acc-btn[type="button"]:hover .etabs-acc-heading,';
		$css .= $scope . ' .etabs-item.is-acc-open > button.etabs-acc-btn[type="button"]:focus .etabs-acc-heading,';
		$css .= $scope . ' .etabs-item.is-acc-open > button.etabs-acc-btn[type="button"] .etabs-acc-title,';
		$css .= $scope . ' .etabs-item.is-acc-open > button.etabs-acc-btn[type="button"]:hover .etabs-acc-title,';
		$css .= $scope . ' .etabs-item.is-acc-open > button.etabs-acc-btn[type="button"]:focus .etabs-acc-title,';
		$css .= $scope . ' .etabs-item.is-acc-open > button.etabs-acc-btn[type="button"] .etabs-acc-subtitle,';
		$css .= $scope . ' .etabs-item.is-acc-open > button.etabs-acc-btn[type="button"]:hover .etabs-acc-subtitle,';
		$css .= $scope . ' .etabs-item.is-acc-open > button.etabs-acc-btn[type="button"]:focus .etabs-acc-subtitle{color:' . $acc_active . ' !important;-webkit-text-fill-color:' . $acc_active . ' !important;}';

		$css .= $scope . ' .etabs-item:not(.is-acc-open) > button.etabs-acc-btn[type="button"] .etabs-acc-icon{color:' . $acc_icon . ' !important;}';
		$css .= $scope . ' .etabs-item.is-acc-open > button.etabs-acc-btn[type="button"] .etabs-acc-icon{color:' . $acc_icon_active . ' !important;}';

		return $css;
	}
}

if ( ! function_exists( 'elementary_tabs_sanitize_slug' ) ) {
	/**
	 * Normalizes and deduplicates a URL hash slug for deep-linking.
	 *
	 * @param string $raw_slug  Explicit slug attribute.
	 * @param string $fallback  Fallback title text.
	 * @param int    $index     Zero-based item index.
	 * @param array  $used_map  Reference map of slugs already used in this block.
	 * @return string Unique sanitized slug.
	 */
	function elementary_tabs_sanitize_slug( string $raw_slug, string $fallback, int $index, array &$used_map ): string {
		$source = '' !== trim( $raw_slug ) ? trim( ltrim( trim( $raw_slug ), '#' ) ) : trim( $fallback );
		$slug   = sanitize_title( $source );

		if ( '' === $slug ) {
			$slug = 'tab-' . ( $index + 1 );
		}

		$candidate = $slug;
		$counter   = 2;
		while ( isset( $used_map[ $candidate ] ) ) {
			$candidate = $slug . '-' . $counter;
			$counter++;
		}

		$used_map[ $candidate ] = true;
		return $candidate;
	}
}

if ( ! function_exists( 'elementary_tabs_render_icon_svg' ) ) {
	/**
	 * Outputs the accordion toggle SVG icon markup directly with escaped attributes.
	 *
	 * @param string $icon_style       Validated icon style ('plus-x', 'plus-minus', 'chevron', 'none').
	 * @param string $stroke_width_css Formatted float string for SVG stroke-width.
	 */
	function elementary_tabs_render_icon_svg( string $icon_style, string $stroke_width_css ): void {
		if ( 'none' === $icon_style ) {
			return;
		}
		?>
		<span class="etabs-acc-icon" aria-hidden="true">
			<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" focusable="false">
				<?php if ( 'chevron' === $icon_style ) : ?>
					<path d="M6 9L12 15L18 9" stroke="currentColor" stroke-width="<?php echo esc_attr( $stroke_width_css ); ?>" stroke-linecap="round" stroke-linejoin="round" />
				<?php else : ?>
					<path class="etabs-icon-line etabs-icon-line--h" d="M5 12H19" stroke="currentColor" stroke-width="<?php echo esc_attr( $stroke_width_css ); ?>" stroke-linecap="round" stroke-linejoin="round" />
					<path class="etabs-icon-line etabs-icon-line--v" d="M12 5V19" stroke="currentColor" stroke-width="<?php echo esc_attr( $stroke_width_css ); ?>" stroke-linecap="round" stroke-linejoin="round" />
				<?php endif; ?>
			</svg>
		</span>
		<?php
	}
}

if ( ! function_exists( 'elementary_tabs_render_block_template' ) ) {
	/**
	 * Isolated block template renderer preventing global variable scope pollution.
	 *
	 * @param array    $attributes Block attributes.
	 * @param WP_Block $block      Block instance containing inner_blocks.
	 */
	function elementary_tabs_render_block_template( array $attributes, WP_Block $block ): void {
		if ( empty( $block->inner_blocks ) ) {
			return;
		}

		$items     = array();
		$used_map  = array();
		$raw_index = 0;

		foreach ( $block->inner_blocks as $child_block ) {
			if ( ! ( $child_block instanceof WP_Block ) || 'elementary/tab-item' !== $child_block->name ) {
				continue;
			}

			$child_attrs = is_array( $child_block->attributes ) ? $child_block->attributes : array();
			$raw_title   = isset( $child_attrs['title'] ) && is_string( $child_attrs['title'] ) ? trim( $child_attrs['title'] ) : '';

			if ( '' === $raw_title ) {
				$raw_title = sprintf(
					/* translators: %d: sequential tab number. */
					__( 'Tab %d', 'elementary-tabs' ),
					$raw_index + 1
				);
			}

			$raw_subtitle = isset( $child_attrs['subtitle'] ) && is_string( $child_attrs['subtitle'] ) ? trim( $child_attrs['subtitle'] ) : '';
			$raw_anchor   = isset( $child_attrs['anchorSlug'] ) && is_string( $child_attrs['anchorSlug'] ) ? $child_attrs['anchorSlug'] : '';
			$slug         = elementary_tabs_sanitize_slug( $raw_anchor, $raw_title, $raw_index, $used_map );

			$extra_classes = array();
			if ( ! empty( $child_attrs['className'] ) && is_string( $child_attrs['className'] ) ) {
				$parts = preg_split( '/\s+/', trim( $child_attrs['className'] ) );
				if ( is_array( $parts ) ) {
					foreach ( $parts as $cls ) {
						$clean_cls = sanitize_html_class( $cls );
						if ( '' !== $clean_cls ) {
							$extra_classes[] = $clean_cls;
						}
					}
				}
			}

			$items[] = array(
				'title'        => $raw_title,
				'subtitle'     => $raw_subtitle,
				'slug'         => $slug,
				'extraClasses' => $extra_classes,
				'panelHtml'    => $child_block->render(),
			);

			$raw_index++;
		}

		$total_items = count( $items );
		if ( 0 === $total_items ) {
			return;
		}

		$allowed_layouts = array( 'horizontal', 'vertical', 'accordion' );
		$layout_desktop  = isset( $attributes['layoutDesktop'] ) && in_array( $attributes['layoutDesktop'], $allowed_layouts, true )
			? $attributes['layoutDesktop']
			: 'horizontal';
		$layout_tablet   = isset( $attributes['layoutTablet'] ) && in_array( $attributes['layoutTablet'], $allowed_layouts, true )
			? $attributes['layoutTablet']
			: 'horizontal';
		$layout_mobile   = isset( $attributes['layoutMobile'] ) && in_array( $attributes['layoutMobile'], $allowed_layouts, true )
			? $attributes['layoutMobile']
			: 'accordion';

		$raw_default      = isset( $attributes['defaultActiveTab'] ) ? absint( $attributes['defaultActiveTab'] ) : 0;
		$safe_default_tab = min( $total_items - 1, max( 0, $raw_default ) );

		$allowed_initial = array( 'closed', 'first', 'default' );
		$mobile_initial  = isset( $attributes['mobileInitialState'] ) && in_array( $attributes['mobileInitialState'], $allowed_initial, true )
			? $attributes['mobileInitialState']
			: 'closed';

		$multiple_open    = ! empty( $attributes['accordionMultipleOpen'] );
		$toggle_close     = ! isset( $attributes['accordionToggleClose'] ) || ! empty( $attributes['accordionToggleClose'] );
		$enable_url_hash  = ! isset( $attributes['enableUrlHash'] ) || ! empty( $attributes['enableUrlHash'] );
		$scroll_to_mobile = ! empty( $attributes['scrollToActiveMobile'] );
		$scroll_offset    = max( 0, min( 300, absint( $attributes['scrollOffset'] ?? 80 ) ) );
		$transition_ms    = max( 0, min( 1000, absint( $attributes['transitionDuration'] ?? 280 ) ) );

		$allowed_align    = array( 'left', 'center', 'right', 'stretch' );
		$tab_alignment    = isset( $attributes['tabAlignment'] ) && in_array( $attributes['tabAlignment'], $allowed_align, true )
			? $attributes['tabAlignment']
			: 'left';
		$vertical_nav_pos = ( isset( $attributes['verticalNavPosition'] ) && 'right' === $attributes['verticalNavPosition'] ) ? 'right' : 'left';
		$vertical_nav_w   = max( 140, min( 520, absint( $attributes['verticalNavWidth'] ?? 280 ) ) );
		$vertical_gap     = max( 0, min( 80, absint( $attributes['verticalGap'] ?? 28 ) ) );

		$tab_gap          = max( 0, min( 60, absint( $attributes['tabGap'] ?? 8 ) ) );
		$tab_nav_mb       = max( 0, min( 80, absint( $attributes['tabNavMarginBottom'] ?? 24 ) ) );
		$tab_padding_y    = max( 2, min( 48, absint( $attributes['tabPaddingY'] ?? 12 ) ) );
		$tab_padding_x    = max( 4, min( 64, absint( $attributes['tabPaddingX'] ?? 20 ) ) );
		$tab_fs_desktop   = max( 11, min( 36, absint( $attributes['tabFontSizeDesktop'] ?? 16 ) ) );
		$tab_fs_tablet    = max( 11, min( 34, absint( $attributes['tabFontSizeTablet'] ?? 15 ) ) );
		$allowed_weights  = array( '400', '500', '600', '700' );
		$tab_font_weight  = isset( $attributes['tabFontWeight'] ) && in_array( $attributes['tabFontWeight'], $allowed_weights, true )
			? $attributes['tabFontWeight']
			: '600';
		$tab_border_w     = max( 0, min( 8, absint( $attributes['tabBorderWidth'] ?? 1 ) ) );
		$tab_radius       = max( 0, min( 60, absint( $attributes['tabBorderRadius'] ?? 6 ) ) );
		$tab_indicator_h  = max( 0, min( 8, absint( $attributes['tabIndicatorHeight'] ?? 0 ) ) );
		$show_nav_border  = ! empty( $attributes['showNavBorder'] );

		$tab_text_color          = elementary_tabs_sanitize_color( $attributes['tabTextColor'] ?? null, '#374151' );
		$tab_text_hover_color    = elementary_tabs_sanitize_color( $attributes['tabTextHoverColor'] ?? null, '#111827' );
		$tab_text_active_color   = elementary_tabs_sanitize_color( $attributes['tabTextActiveColor'] ?? null, '#FFFFFF' );
		$tab_bg_color            = elementary_tabs_sanitize_color( $attributes['tabBgColor'] ?? null, 'transparent' );
		$tab_bg_hover_color      = elementary_tabs_sanitize_color( $attributes['tabBgHoverColor'] ?? null, '#F3F4F6' );
		$tab_bg_active_color     = elementary_tabs_sanitize_color( $attributes['tabBgActiveColor'] ?? null, '#111827' );
		$tab_border_color        = elementary_tabs_sanitize_color( $attributes['tabBorderColor'] ?? null, '#E5E7EB' );
		$tab_border_hover_color  = elementary_tabs_sanitize_color( $attributes['tabBorderHoverColor'] ?? null, '#D1D5DB' );
		$tab_border_active_color = elementary_tabs_sanitize_color( $attributes['tabBorderActiveColor'] ?? null, '#111827' );
		$tab_indicator_color     = elementary_tabs_sanitize_color( $attributes['tabIndicatorColor'] ?? null, '#111827' );
		$nav_border_color        = elementary_tabs_sanitize_color( $attributes['navBorderColor'] ?? null, '#E5E7EB' );

		$acc_gap           = max( 0, min( 48, absint( $attributes['accGap'] ?? 12 ) ) );
		$acc_padding_y     = max( 4, min( 48, absint( $attributes['accPaddingY'] ?? 16 ) ) );
		$acc_padding_x     = max( 6, min( 56, absint( $attributes['accPaddingX'] ?? 18 ) ) );
		$acc_font_size     = max( 12, min( 34, absint( $attributes['accFontSize'] ?? 17 ) ) );
		$acc_font_weight   = isset( $attributes['accFontWeight'] ) && in_array( $attributes['accFontWeight'], $allowed_weights, true )
			? $attributes['accFontWeight']
			: '500';
		$acc_border_w      = max( 0, min( 8, absint( $attributes['accBorderWidth'] ?? 1 ) ) );
		$acc_radius        = max( 0, min( 48, absint( $attributes['accBorderRadius'] ?? 4 ) ) );
		$allowed_icons     = array( 'plus-x', 'plus-minus', 'chevron', 'none' );
		$acc_icon_style    = isset( $attributes['accIconStyle'] ) && in_array( $attributes['accIconStyle'], $allowed_icons, true )
			? $attributes['accIconStyle']
			: 'plus-x';
		$acc_icon_pos      = ( isset( $attributes['accIconPosition'] ) && 'right' === $attributes['accIconPosition'] ) ? 'right' : 'left';
		$acc_icon_size     = max( 12, min( 44, absint( $attributes['accIconSize'] ?? 24 ) ) );
		$acc_icon_stroke   = max( 1.0, min( 4.0, floatval( $attributes['accIconStrokeWidth'] ?? 2.5 ) ) );
		$acc_stroke_css    = number_format( $acc_icon_stroke, 2, '.', '' );
		$acc_icon_gap      = max( 4, min( 40, absint( $attributes['accIconGap'] ?? 14 ) ) );
		$acc_panel_divider = ! empty( $attributes['accPanelDivider'] );

		$acc_text_color          = elementary_tabs_sanitize_color( $attributes['accTextColor'] ?? null, '#111827' );
		$acc_text_hover_color    = elementary_tabs_sanitize_color( $attributes['accTextHoverColor'] ?? null, '#111827' );
		$acc_text_active_color   = elementary_tabs_sanitize_color( $attributes['accTextActiveColor'] ?? null, '#111827' );
		$acc_bg_color            = elementary_tabs_sanitize_color( $attributes['accBgColor'] ?? null, 'transparent' );
		$acc_bg_hover_color      = elementary_tabs_sanitize_color( $attributes['accBgHoverColor'] ?? null, 'rgba(0, 0, 0, 0.03)' );
		$acc_bg_active_color     = elementary_tabs_sanitize_color( $attributes['accBgActiveColor'] ?? null, 'transparent' );
		$acc_border_color        = elementary_tabs_sanitize_color( $attributes['accBorderColor'] ?? null, '#D1D5DB' );
		$acc_border_hover_color  = elementary_tabs_sanitize_color( $attributes['accBorderHoverColor'] ?? null, '#9CA3AF' );
		$acc_border_active_color = elementary_tabs_sanitize_color( $attributes['accBorderActiveColor'] ?? null, '#111827' );
		$acc_icon_color          = elementary_tabs_sanitize_color( $attributes['accIconColor'] ?? null, 'currentColor' );
		$acc_icon_active_color   = elementary_tabs_sanitize_color( $attributes['accIconActiveColor'] ?? null, 'currentColor' );

		$panel_pad_desktop = max( 0, min( 96, absint( $attributes['panelPaddingDesktop'] ?? 28 ) ) );
		$panel_pad_tablet  = max( 0, min( 80, absint( $attributes['panelPaddingTablet'] ?? 24 ) ) );
		$panel_pad_mobile  = max( 0, min( 64, absint( $attributes['panelPaddingMobile'] ?? 18 ) ) );
		$panel_bg_color    = elementary_tabs_sanitize_color( $attributes['panelBgColor'] ?? null, 'transparent' );
		$panel_border_col  = elementary_tabs_sanitize_color( $attributes['panelBorderColor'] ?? null, '#E5E7EB' );
		$panel_border_w    = max( 0, min( 8, absint( $attributes['panelBorderWidth'] ?? 1 ) ) );
		$panel_radius      = max( 0, min( 48, absint( $attributes['panelBorderRadius'] ?? 8 ) ) );

		$style_vars = array(
			'--etabs-vnav-width'          => $vertical_nav_w . 'px',
			'--etabs-vgap'                => $vertical_gap . 'px',
			'--etabs-tab-gap'             => $tab_gap . 'px',
			'--etabs-nav-mb'              => $tab_nav_mb . 'px',
			'--etabs-tab-py'              => $tab_padding_y . 'px',
			'--etabs-tab-px'              => $tab_padding_x . 'px',
			'--etabs-tab-fs-desktop'      => $tab_fs_desktop . 'px',
			'--etabs-tab-fs-tablet'       => $tab_fs_tablet . 'px',
			'--etabs-tab-fw'              => $tab_font_weight,
			'--etabs-tab-bw'              => $tab_border_w . 'px',
			'--etabs-tab-radius'          => $tab_radius . 'px',
			'--etabs-tab-indicator-h'     => $tab_indicator_h . 'px',
			'--etabs-tab-color'           => $tab_text_color,
			'--etabs-tab-hover-color'     => $tab_text_hover_color,
			'--etabs-tab-active-color'    => $tab_text_active_color,
			'--etabs-tab-bg'              => $tab_bg_color,
			'--etabs-tab-hover-bg'        => $tab_bg_hover_color,
			'--etabs-tab-active-bg'       => $tab_bg_active_color,
			'--etabs-tab-border'          => $tab_border_color,
			'--etabs-tab-hover-border'    => $tab_border_hover_color,
			'--etabs-tab-active-border'   => $tab_border_active_color,
			'--etabs-tab-indicator'       => $tab_indicator_color,
			'--etabs-nav-border'          => $nav_border_color,
			'--etabs-acc-gap'             => $acc_gap . 'px',
			'--etabs-acc-py'              => $acc_padding_y . 'px',
			'--etabs-acc-px'              => $acc_padding_x . 'px',
			'--etabs-acc-fs'              => $acc_font_size . 'px',
			'--etabs-acc-fw'              => $acc_font_weight,
			'--etabs-acc-bw'              => $acc_border_w . 'px',
			'--etabs-acc-radius'          => $acc_radius . 'px',
			'--etabs-acc-icon-size'       => $acc_icon_size . 'px',
			'--etabs-acc-icon-gap'        => $acc_icon_gap . 'px',
			'--etabs-acc-color'           => $acc_text_color,
			'--etabs-acc-hover-color'     => $acc_text_hover_color,
			'--etabs-acc-active-color'    => $acc_text_active_color,
			'--etabs-acc-bg'              => $acc_bg_color,
			'--etabs-acc-hover-bg'        => $acc_bg_hover_color,
			'--etabs-acc-active-bg'       => $acc_bg_active_color,
			'--etabs-acc-border'          => $acc_border_color,
			'--etabs-acc-hover-border'    => $acc_border_hover_color,
			'--etabs-acc-active-border'   => $acc_border_active_color,
			'--etabs-acc-icon-color'      => $acc_icon_color,
			'--etabs-acc-icon-active-col' => $acc_icon_active_color,
			'--etabs-panel-pad-desktop'   => $panel_pad_desktop . 'px',
			'--etabs-panel-pad-tablet'    => $panel_pad_tablet . 'px',
			'--etabs-panel-pad-mobile'    => $panel_pad_mobile . 'px',
			'--etabs-panel-bg'            => $panel_bg_color,
			'--etabs-panel-border'        => $panel_border_col,
			'--etabs-panel-bw'            => $panel_border_w . 'px',
			'--etabs-panel-radius'        => $panel_radius . 'px',
			'--etabs-duration'            => $transition_ms . 'ms',
		);

		$inline_style = '';
		foreach ( $style_vars as $prop => $val ) {
			$inline_style .= $prop . ':' . $val . ';';
		}

		$classes = array(
			'etabs-root',
			'etabs-desktop-' . $layout_desktop,
			'etabs-tablet-' . $layout_tablet,
			'etabs-mobile-' . $layout_mobile,
			'etabs-align-' . $tab_alignment,
			'etabs-vpos-' . $vertical_nav_pos,
			'etabs-icon-style-' . $acc_icon_style,
			'etabs-icon-pos-' . $acc_icon_pos,
		);

		if ( $show_nav_border ) {
			$classes[] = 'etabs-has-nav-border';
		}
		if ( $acc_panel_divider ) {
			$classes[] = 'etabs-has-acc-divider';
		}
		if ( $tab_indicator_h > 0 ) {
			$classes[] = 'etabs-has-indicator';
		}

		$instance_id = sanitize_html_class( wp_unique_id( 'etabs-' ) );

		$scoped_color_css = elementary_tabs_build_scoped_color_css(
			$instance_id,
			array(
				'tab_text'        => $tab_text_color,
				'tab_hover'       => $tab_text_hover_color,
				'tab_active'      => $tab_text_active_color,
				'acc_text'        => $acc_text_color,
				'acc_hover'       => $acc_text_hover_color,
				'acc_active'      => $acc_text_active_color,
				'acc_icon'        => $acc_icon_color,
				'acc_icon_active' => $acc_icon_active_color,
			)
		);

		if ( '' !== $scoped_color_css ) {
			$inline_handle = 'elementary-tabs-inline-style';
			if ( ! wp_style_is( $inline_handle, 'registered' ) ) {
				$inline_deps = ( wp_style_is( 'elementary-tabs-style', 'registered' ) && ! wp_style_is( 'elementary-tabs-style', 'done' ) )
					? array( 'elementary-tabs-style' )
					: array();
				$plugin_ver  = defined( 'ELEMENTARY_TABS_VERSION' ) ? ELEMENTARY_TABS_VERSION : '1.0.1';
				wp_register_style( $inline_handle, false, $inline_deps, $plugin_ver );
			}
			wp_enqueue_style( $inline_handle );
			wp_add_inline_style( $inline_handle, $scoped_color_css );
		}

		$frontend_config = array(
			'instanceId'       => $instance_id,
			'layoutDesktop'    => $layout_desktop,
			'layoutTablet'     => $layout_tablet,
			'layoutMobile'     => $layout_mobile,
			'defaultActiveTab' => $safe_default_tab,
			'mobileInitial'    => $mobile_initial,
			'multipleOpen'     => $multiple_open,
			'toggleClose'      => $toggle_close,
			'enableUrlHash'    => $enable_url_hash,
			'scrollToMobile'   => $scroll_to_mobile,
			'scrollOffset'     => $scroll_offset,
		);

		$wrapper_attributes = get_block_wrapper_attributes(
			array(
				'class'             => implode( ' ', $classes ),
				'style'             => $inline_style,
				'data-etabs-uid'    => $instance_id,
				'data-etabs-config' => wp_json_encode( $frontend_config ),
			)
		);

		$default_orientation = ( 'vertical' === $layout_desktop ) ? 'vertical' : 'horizontal';
		?>
		<div <?php echo $wrapper_attributes; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped ?>>
			<div class="etabs-shell">
				<div class="etabs-nav" role="tablist" aria-label="<?php echo esc_attr__( 'Content tabs', 'elementary-tabs' ); ?>" aria-orientation="<?php echo esc_attr( $default_orientation ); ?>">
					<?php foreach ( $items as $index => $item ) : ?>
						<?php
						$is_tab_active = ( $index === $safe_default_tab );
						$tab_btn_id    = $instance_id . '-tab-' . $index;
						$panel_id      = $instance_id . '-panel-' . $index;
						$tab_btn_class = 'etabs-tab-btn' . ( $is_tab_active ? ' is-active' : '' );
						?>
						<button
							type="button"
							id="<?php echo esc_attr( $tab_btn_id ); ?>"
							class="<?php echo esc_attr( $tab_btn_class ); ?>"
							role="tab"
							aria-selected="<?php echo $is_tab_active ? 'true' : 'false'; ?>"
							aria-controls="<?php echo esc_attr( $panel_id ); ?>"
							tabindex="<?php echo $is_tab_active ? '0' : '-1'; ?>"
							data-etabs-tab="<?php echo esc_attr( (string) $index ); ?>"
							data-etabs-slug="<?php echo esc_attr( $item['slug'] ); ?>"
						>
							<span class="etabs-tab-label"><?php echo esc_html( $item['title'] ); ?></span>
							<?php if ( '' !== $item['subtitle'] ) : ?>
								<span class="etabs-tab-subtitle"><?php echo esc_html( $item['subtitle'] ); ?></span>
							<?php endif; ?>
						</button>
					<?php endforeach; ?>
				</div>

				<div class="etabs-panels">
					<?php foreach ( $items as $index => $item ) : ?>
						<?php
						$is_tab_active = ( $index === $safe_default_tab );
						$is_acc_open   = ( 'first' === $mobile_initial && 0 === $index ) || ( 'default' === $mobile_initial && $index === $safe_default_tab );

						$item_classes = array( 'etabs-item' );
						if ( $is_tab_active ) {
							$item_classes[] = 'is-tab-active';
						}
						if ( $is_acc_open ) {
							$item_classes[] = 'is-acc-open';
						}
						if ( ! empty( $item['extraClasses'] ) ) {
							$item_classes = array_merge( $item_classes, $item['extraClasses'] );
						}

						$tab_btn_id = $instance_id . '-tab-' . $index;
						$acc_btn_id = $instance_id . '-acc-' . $index;
						$panel_id   = $instance_id . '-panel-' . $index;
						?>
						<div
							class="<?php echo esc_attr( implode( ' ', $item_classes ) ); ?>"
							data-etabs-item="<?php echo esc_attr( (string) $index ); ?>"
							data-etabs-slug="<?php echo esc_attr( $item['slug'] ); ?>"
						>
							<button
								type="button"
								id="<?php echo esc_attr( $acc_btn_id ); ?>"
								class="etabs-acc-btn"
								aria-expanded="<?php echo $is_acc_open ? 'true' : 'false'; ?>"
								aria-controls="<?php echo esc_attr( $panel_id ); ?>"
								data-etabs-acc="<?php echo esc_attr( (string) $index ); ?>"
							>
								<?php if ( 'left' === $acc_icon_pos ) : ?>
									<?php elementary_tabs_render_icon_svg( $acc_icon_style, $acc_stroke_css ); ?>
								<?php endif; ?>

								<span class="etabs-acc-heading">
									<span class="etabs-acc-title"><?php echo esc_html( $item['title'] ); ?></span>
									<?php if ( '' !== $item['subtitle'] ) : ?>
										<span class="etabs-acc-subtitle"><?php echo esc_html( $item['subtitle'] ); ?></span>
									<?php endif; ?>
								</span>

								<?php if ( 'right' === $acc_icon_pos ) : ?>
									<?php elementary_tabs_render_icon_svg( $acc_icon_style, $acc_stroke_css ); ?>
								<?php endif; ?>
							</button>

							<div
								id="<?php echo esc_attr( $panel_id ); ?>"
								class="etabs-panel"
								role="tabpanel"
								aria-labelledby="<?php echo esc_attr( $tab_btn_id ); ?>"
								data-etabs-panel="<?php echo esc_attr( (string) $index ); ?>"
							>
								<div class="etabs-panel-inner">
									<div class="etabs-panel-content">
										<?php echo $item['panelHtml']; // phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- Rendered via WP_Block::render(). ?>
									</div>
								</div>
							</div>
						</div>
					<?php endforeach; ?>
				</div>
			</div>
		</div>
		<?php
	}
}

elementary_tabs_render_block_template( $attributes, $block );