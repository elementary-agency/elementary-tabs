import { __, sprintf } from '@wordpress/i18n';
import { useState, useEffect } from '@wordpress/element';
import { createBlock } from '@wordpress/blocks';
import { useSelect, useDispatch } from '@wordpress/data';
import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
} from '@wordpress/block-editor';
import {
	PanelBody,
	SelectControl,
	RangeControl,
	ToggleControl,
	Button,
	Dropdown,
	ColorIndicator,
	ColorPalette,
} from '@wordpress/components';

const DEFAULT_TABS_TEMPLATE = [
	[
		'elementary/tab-item',
		{ title: __( 'Brand Development & Strategy', 'elementary-tabs' ) },
	],
	[
		'elementary/tab-item',
		{ title: __( 'Web Design & Development', 'elementary-tabs' ) },
	],
	[
		'elementary/tab-item',
		{ title: __( 'Digital Marketing & Social Media', 'elementary-tabs' ) },
	],
];

const LAYOUT_OPTIONS = [
	{
		label: __( 'Horizontal Tabs', 'elementary-tabs' ),
		value: 'horizontal',
	},
	{
		label: __( 'Vertical Tabs', 'elementary-tabs' ),
		value: 'vertical',
	},
	{
		label: __( 'Accordion (Collapsible)', 'elementary-tabs' ),
		value: 'accordion',
	},
];

const FONT_WEIGHT_OPTIONS = [
	{ label: '400 (Regular)', value: '400' },
	{ label: '500 (Medium)', value: '500' },
	{ label: '600 (Semi-Bold)', value: '600' },
	{ label: '700 (Bold)', value: '700' },
];

const WP_DEFAULT_COLORS = [
	{ name: __( 'Black', 'elementary-tabs' ), color: '#000000' },
	{ name: __( 'Cyan bluish gray', 'elementary-tabs' ), color: '#abb8c3' },
	{ name: __( 'White', 'elementary-tabs' ), color: '#ffffff' },
	{ name: __( 'Pale pink', 'elementary-tabs' ), color: '#f78da7' },
	{ name: __( 'Vivid red', 'elementary-tabs' ), color: '#cf2e2e' },
	{ name: __( 'Luminous vivid orange', 'elementary-tabs' ), color: '#ff6900' },
	{ name: __( 'Luminous vivid amber', 'elementary-tabs' ), color: '#fcb900' },
	{ name: __( 'Light green cyan', 'elementary-tabs' ), color: '#7bdcb5' },
	{ name: __( 'Vivid green cyan', 'elementary-tabs' ), color: '#00d084' },
	{ name: __( 'Pale cyan blue', 'elementary-tabs' ), color: '#8ed1fc' },
	{ name: __( 'Vivid cyan blue', 'elementary-tabs' ), color: '#0693e3' },
	{ name: __( 'Vivid purple', 'elementary-tabs' ), color: '#9b51e0' },
];

function sanitizeEditorCssColor( rawColor, fallback ) {
	if ( typeof rawColor !== 'string' ) {
		return fallback;
	}
	const trimmed = rawColor.trim();
	if ( ! trimmed || /[;{}<>\\]/.test( trimmed ) ) {
		return fallback;
	}
	return trimmed;
}

function buildEditorScopedColorCss( uid, colors ) {
	if ( ! uid ) {
		return '';
	}

	const scope = `:is(html,#etabs-s1):is(html,#etabs-s2) .wp-block-elementary-tabs[data-etabs-uid="${ uid }"]`;
	const tabText = sanitizeEditorCssColor( colors.tabTextColor, '#374151' );
	const tabHover = sanitizeEditorCssColor(
		colors.tabTextHoverColor,
		'#111827'
	);
	const tabActive = sanitizeEditorCssColor(
		colors.tabTextActiveColor,
		'#FFFFFF'
	);
	const accText = sanitizeEditorCssColor( colors.accTextColor, '#111827' );
	const accHover = sanitizeEditorCssColor(
		colors.accTextHoverColor,
		'#111827'
	);
	const accActive = sanitizeEditorCssColor(
		colors.accTextActiveColor,
		'#111827'
	);
	const accIcon = sanitizeEditorCssColor(
		colors.accIconColor,
		'currentColor'
	);
	const accIconActive = sanitizeEditorCssColor(
		colors.accIconActiveColor,
		'currentColor'
	);

	return `
${ scope } .etabs-nav > button.etabs-tab-btn[type="button"]:not(.is-active),
${ scope } .etabs-nav > button.etabs-tab-btn[type="button"]:not(.is-active):focus,
${ scope } .etabs-nav > button.etabs-tab-btn[type="button"]:not(.is-active) .etabs-tab-label,
${ scope } .etabs-nav > button.etabs-tab-btn[type="button"]:not(.is-active):focus .etabs-tab-label,
${ scope } .etabs-nav > button.etabs-tab-btn[type="button"]:not(.is-active) .etabs-tab-subtitle,
${ scope } .etabs-nav > button.etabs-tab-btn[type="button"]:not(.is-active):focus .etabs-tab-subtitle {
	color: ${ tabText } !important;
	-webkit-text-fill-color: ${ tabText } !important;
}
${ scope } .etabs-nav > button.etabs-tab-btn[type="button"]:not(.is-active):hover,
${ scope } .etabs-nav > button.etabs-tab-btn[type="button"]:not(.is-active):hover .etabs-tab-label,
${ scope } .etabs-nav > button.etabs-tab-btn[type="button"]:not(.is-active):hover .etabs-tab-subtitle {
	color: ${ tabHover } !important;
	-webkit-text-fill-color: ${ tabHover } !important;
}
${ scope } .etabs-nav > button.etabs-tab-btn[type="button"].is-active,
${ scope } .etabs-nav > button.etabs-tab-btn[type="button"].is-active:hover,
${ scope } .etabs-nav > button.etabs-tab-btn[type="button"].is-active:focus,
${ scope } .etabs-nav > button.etabs-tab-btn[type="button"].is-active .etabs-tab-label,
${ scope } .etabs-nav > button.etabs-tab-btn[type="button"].is-active:hover .etabs-tab-label,
${ scope } .etabs-nav > button.etabs-tab-btn[type="button"].is-active:focus .etabs-tab-label,
${ scope } .etabs-nav > button.etabs-tab-btn[type="button"].is-active .etabs-tab-subtitle,
${ scope } .etabs-nav > button.etabs-tab-btn[type="button"].is-active:hover .etabs-tab-subtitle,
${ scope } .etabs-nav > button.etabs-tab-btn[type="button"].is-active:focus .etabs-tab-subtitle {
	color: ${ tabActive } !important;
	-webkit-text-fill-color: ${ tabActive } !important;
}
${ scope } button.etabs-acc-btn[type="button"]:not(.is-open),
${ scope } button.etabs-acc-btn[type="button"]:not(.is-open):focus,
${ scope } button.etabs-acc-btn[type="button"]:not(.is-open) .etabs-acc-heading,
${ scope } button.etabs-acc-btn[type="button"]:not(.is-open):focus .etabs-acc-heading,
${ scope } button.etabs-acc-btn[type="button"]:not(.is-open) .etabs-acc-title,
${ scope } button.etabs-acc-btn[type="button"]:not(.is-open):focus .etabs-acc-title,
${ scope } button.etabs-acc-btn[type="button"]:not(.is-open) .etabs-acc-subtitle,
${ scope } button.etabs-acc-btn[type="button"]:not(.is-open):focus .etabs-acc-subtitle {
	color: ${ accText } !important;
	-webkit-text-fill-color: ${ accText } !important;
}
${ scope } button.etabs-acc-btn[type="button"]:not(.is-open):hover,
${ scope } button.etabs-acc-btn[type="button"]:not(.is-open):hover .etabs-acc-heading,
${ scope } button.etabs-acc-btn[type="button"]:not(.is-open):hover .etabs-acc-title,
${ scope } button.etabs-acc-btn[type="button"]:not(.is-open):hover .etabs-acc-subtitle {
	color: ${ accHover } !important;
	-webkit-text-fill-color: ${ accHover } !important;
}
${ scope } button.etabs-acc-btn[type="button"].is-open,
${ scope } button.etabs-acc-btn[type="button"].is-open:hover,
${ scope } button.etabs-acc-btn[type="button"].is-open:focus,
${ scope } button.etabs-acc-btn[type="button"].is-open .etabs-acc-heading,
${ scope } button.etabs-acc-btn[type="button"].is-open:hover .etabs-acc-heading,
${ scope } button.etabs-acc-btn[type="button"].is-open:focus .etabs-acc-heading,
${ scope } button.etabs-acc-btn[type="button"].is-open .etabs-acc-title,
${ scope } button.etabs-acc-btn[type="button"].is-open:hover .etabs-acc-title,
${ scope } button.etabs-acc-btn[type="button"].is-open:focus .etabs-acc-title,
${ scope } button.etabs-acc-btn[type="button"].is-open .etabs-acc-subtitle,
${ scope } button.etabs-acc-btn[type="button"].is-open:hover .etabs-acc-subtitle,
${ scope } button.etabs-acc-btn[type="button"].is-open:focus .etabs-acc-subtitle {
	color: ${ accActive } !important;
	-webkit-text-fill-color: ${ accActive } !important;
}
${ scope } button.etabs-acc-btn[type="button"]:not(.is-open) .etabs-acc-icon {
	color: ${ accIcon } !important;
}
${ scope } button.etabs-acc-btn[type="button"].is-open .etabs-acc-icon {
	color: ${ accIconActive } !important;
}`;
}

function normalizeColorList( list ) {
	if ( ! Array.isArray( list ) ) {
		return [];
	}

	return list
		.filter(
			( item ) =>
				item &&
				typeof item === 'object' &&
				typeof item.color === 'string' &&
				item.color.trim() !== ''
		)
		.map( ( item ) => ( {
			name: item.name || item.slug || item.color,
			color: item.color,
		} ) );
}

function extractColorPalettes( settings ) {
	if ( ! settings || typeof settings !== 'object' ) {
		return [
			{
				name: __( 'Default', 'elementary-tabs' ),
				colors: WP_DEFAULT_COLORS,
			},
		];
	}

	const paletteGroup =
		settings?.color?.palette ||
		settings?.__experimentalFeatures?.color?.palette;

	const themeList = normalizeColorList(
		Array.isArray( paletteGroup?.theme ) && paletteGroup.theme.length > 0
			? paletteGroup.theme
			: settings.colors
	);
	const customList = normalizeColorList( paletteGroup?.custom );
	const defaultList = normalizeColorList(
		Array.isArray( paletteGroup?.default ) && paletteGroup.default.length > 0
			? paletteGroup.default
			: WP_DEFAULT_COLORS
	);

	const groups = [];

	if ( themeList.length > 0 ) {
		groups.push( {
			name: __( 'Theme', 'elementary-tabs' ),
			colors: themeList,
		} );
	}

	if ( customList.length > 0 ) {
		groups.push( {
			name: __( 'Custom', 'elementary-tabs' ),
			colors: customList,
		} );
	}

	if ( defaultList.length > 0 ) {
		groups.push( {
			name: __( 'Default', 'elementary-tabs' ),
			colors: defaultList,
		} );
	}

	return groups;
}

function ColorRow( { label, value, onChange, colors, fallback } ) {
	return (
		<div className="etabs-color-row">
			<Dropdown
				popoverProps={ { placement: 'left-start' } }
				renderToggle={ ( { isOpen, onToggle } ) => (
					<button
						type="button"
						className="etabs-color-row__btn"
						onClick={ onToggle }
						aria-expanded={ isOpen }
					>
						<ColorIndicator colorValue={ value } />
						<span className="etabs-color-row__label">{ label }</span>
					</button>
				) }
				renderContent={ () => (
					<div className="etabs-color-popover">
						<ColorPalette
							colors={ colors }
							value={ value }
							onChange={ ( next ) =>
								onChange( next ? next : fallback )
							}
							enableAlpha={ true }
							clearable={ true }
						/>
					</div>
				) }
			/>
		</div>
	);
}

function DeviceSelector( { value, onChange } ) {
	const devices = [
		{ id: 'desktop', label: __( 'Desktop', 'elementary-tabs' ) },
		{ id: 'tablet', label: __( 'Tablet', 'elementary-tabs' ) },
		{ id: 'mobile', label: __( 'Mobile', 'elementary-tabs' ) },
	];

	return (
		<div
			role="group"
			aria-label={ __( 'Preview device', 'elementary-tabs' ) }
			className="components-button-group etabs-device-group"
		>
			{ devices.map( ( dev ) => (
				<Button
					key={ dev.id }
					variant={ value === dev.id ? 'primary' : 'secondary' }
					size="small"
					aria-pressed={ value === dev.id }
					onClick={ () => onChange( dev.id ) }
				>
					{ dev.label }
				</Button>
			) ) }
		</div>
	);
}

function AccordionIconPreview( { iconStyle, strokeWidth } ) {
	if ( iconStyle === 'none' ) {
		return null;
	}

	return (
		<span className="etabs-acc-icon" aria-hidden="true">
			<svg
				viewBox="0 0 24 24"
				fill="none"
				xmlns="http://www.w3.org/2000/svg"
			>
				{ iconStyle === 'chevron' ? (
					<path
						d="M6 9L12 15L18 9"
						stroke="currentColor"
						strokeWidth={ strokeWidth }
						strokeLinecap="round"
						strokeLinejoin="round"
					/>
				) : (
					<>
						<path
							className="etabs-icon-line etabs-icon-line--h"
							d="M5 12H19"
							stroke="currentColor"
							strokeWidth={ strokeWidth }
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
						<path
							className="etabs-icon-line etabs-icon-line--v"
							d="M12 5V19"
							stroke="currentColor"
							strokeWidth={ strokeWidth }
							strokeLinecap="round"
							strokeLinejoin="round"
						/>
					</>
				) }
			</svg>
		</span>
	);
}

export default function Edit( { attributes, setAttributes, clientId } ) {
	const {
		layoutDesktop,
		layoutTablet,
		layoutMobile,
		defaultActiveTab,
		mobileInitialState,
		accordionMultipleOpen,
		accordionToggleClose,
		enableUrlHash,
		scrollToActiveMobile,
		scrollOffset,
		transitionDuration,
		tabAlignment,
		verticalNavPosition,
		verticalNavWidth,
		verticalGap,
		tabGap,
		tabNavMarginBottom,
		tabPaddingY,
		tabPaddingX,
		tabFontSizeDesktop,
		tabFontSizeTablet,
		tabFontWeight,
		tabBorderWidth,
		tabBorderRadius,
		tabIndicatorHeight,
		showNavBorder,
		tabTextColor,
		tabTextHoverColor,
		tabTextActiveColor,
		tabBgColor,
		tabBgHoverColor,
		tabBgActiveColor,
		tabBorderColor,
		tabBorderHoverColor,
		tabBorderActiveColor,
		tabIndicatorColor,
		navBorderColor,
		accGap,
		accPaddingY,
		accPaddingX,
		accFontSize,
		accFontWeight,
		accBorderWidth,
		accBorderRadius,
		accIconStyle,
		accIconPosition,
		accIconSize,
		accIconStrokeWidth,
		accIconGap,
		accPanelDivider,
		accTextColor,
		accTextHoverColor,
		accTextActiveColor,
		accBgColor,
		accBgHoverColor,
		accBgActiveColor,
		accBorderColor,
		accBorderHoverColor,
		accBorderActiveColor,
		accIconColor,
		accIconActiveColor,
		panelPaddingDesktop,
		panelPaddingTablet,
		panelPaddingMobile,
		panelBgColor,
		panelBorderColor,
		panelBorderWidth,
		panelBorderRadius,
	} = attributes;

	const [ activeClientId, setActiveClientId ] = useState( null );
	const [ previewDevice, setPreviewDevice ] = useState( 'desktop' );

	const { childBlocks, selectedChildId, colorPalettes } = useSelect(
		( select ) => {
			const editor = select( 'core/block-editor' );
			const children = editor.getBlocks( clientId );
			const selectedId = editor.getSelectedBlockClientId();
			let matchedId = null;

			if ( selectedId ) {
				const direct = children.find(
					( b ) => b.clientId === selectedId
				);
				if ( direct ) {
					matchedId = direct.clientId;
				} else {
					const parents = editor.getBlockParentsByBlockName(
						selectedId,
						'elementary/tab-item'
					);
					if ( Array.isArray( parents ) && parents.length > 0 ) {
						const parentMatch = children.find( ( b ) =>
							parents.includes( b.clientId )
						);
						if ( parentMatch ) {
							matchedId = parentMatch.clientId;
						}
					}
				}
			}

			const settings = editor.getSettings ? editor.getSettings() : {};
			return {
				childBlocks: children,
				selectedChildId: matchedId,
				colorPalettes: extractColorPalettes( settings ),
			};
		},
		[ clientId ]
	);

	const { insertBlock, moveBlocksUp, moveBlocksDown, removeBlock } =
		useDispatch( 'core/block-editor' );

	useEffect( () => {
		if ( selectedChildId && selectedChildId !== activeClientId ) {
			setActiveClientId( selectedChildId );
		}
	}, [ selectedChildId, activeClientId ] );

	useEffect( () => {
		if ( childBlocks.length === 0 ) {
			return;
		}
		const exists = childBlocks.some(
			( b ) => b.clientId === activeClientId
		);
		if ( ! exists ) {
			const safeIdx = Math.min(
				childBlocks.length - 1,
				Math.max( 0, defaultActiveTab || 0 )
			);
			setActiveClientId(
				childBlocks[ safeIdx ]?.clientId || childBlocks[ 0 ].clientId
			);
		}
	}, [ childBlocks, activeClientId, defaultActiveTab ] );

	const activeIndex = Math.max(
		0,
		childBlocks.findIndex( ( b ) => b.clientId === activeClientId )
	);
	const effectiveActiveId = childBlocks[ activeIndex ]?.clientId || null;

	const handleAddTab = () => {
		const nextNum = childBlocks.length + 1;
		const newTab = createBlock( 'elementary/tab-item', {
			title: sprintf(
				/* translators: %d: new sequential tab number. */
				__( 'Tab %d', 'elementary-tabs' ),
				nextNum
			),
		} );
		insertBlock( newTab, childBlocks.length, clientId, false );
		setActiveClientId( newTab.clientId );
	};

	const handleMovePrev = () => {
		if ( effectiveActiveId && activeIndex > 0 ) {
			moveBlocksUp( [ effectiveActiveId ], clientId );
		}
	};

	const handleMoveNext = () => {
		if ( effectiveActiveId && activeIndex < childBlocks.length - 1 ) {
			moveBlocksDown( [ effectiveActiveId ], clientId );
		}
	};

	const handleRemoveActive = () => {
		if ( ! effectiveActiveId || childBlocks.length <= 1 ) {
			return;
		}
		const fallbackIndex = activeIndex > 0 ? activeIndex - 1 : 1;
		const nextFocusId = childBlocks[ fallbackIndex ]?.clientId || null;
		removeBlock( effectiveActiveId, false );
		setActiveClientId( nextFocusId );
	};

	const activeMode =
		previewDevice === 'mobile'
			? layoutMobile
			: previewDevice === 'tablet'
			? layoutTablet
			: layoutDesktop;

	const currentPanelPadding =
		previewDevice === 'mobile'
			? panelPaddingMobile
			: previewDevice === 'tablet'
			? panelPaddingTablet
			: panelPaddingDesktop;

	const currentTabFontSize =
		previewDevice === 'tablet' ? tabFontSizeTablet : tabFontSizeDesktop;

	const styleVars = {
		'--etabs-vnav-width': `${ verticalNavWidth }px`,
		'--etabs-vgap': `${ verticalGap }px`,
		'--etabs-tab-gap': `${ tabGap }px`,
		'--etabs-nav-mb': `${ tabNavMarginBottom }px`,
		'--etabs-tab-py': `${ tabPaddingY }px`,
		'--etabs-tab-px': `${ tabPaddingX }px`,
		'--etabs-tab-fs-current': `${ currentTabFontSize }px`,
		'--etabs-tab-fw': tabFontWeight,
		'--etabs-tab-bw': `${ tabBorderWidth }px`,
		'--etabs-tab-radius': `${ tabBorderRadius }px`,
		'--etabs-tab-indicator-h': `${ tabIndicatorHeight }px`,
		'--etabs-tab-color': tabTextColor,
		'--etabs-tab-hover-color': tabTextHoverColor,
		'--etabs-tab-active-color': tabTextActiveColor,
		'--etabs-tab-bg': tabBgColor,
		'--etabs-tab-hover-bg': tabBgHoverColor,
		'--etabs-tab-active-bg': tabBgActiveColor,
		'--etabs-tab-border': tabBorderColor,
		'--etabs-tab-hover-border': tabBorderHoverColor,
		'--etabs-tab-active-border': tabBorderActiveColor,
		'--etabs-tab-indicator': tabIndicatorColor,
		'--etabs-nav-border': navBorderColor,
		'--etabs-acc-gap': `${ accGap }px`,
		'--etabs-acc-py': `${ accPaddingY }px`,
		'--etabs-acc-px': `${ accPaddingX }px`,
		'--etabs-acc-fs': `${ accFontSize }px`,
		'--etabs-acc-fw': accFontWeight,
		'--etabs-acc-bw': `${ accBorderWidth }px`,
		'--etabs-acc-radius': `${ accBorderRadius }px`,
		'--etabs-acc-icon-size': `${ accIconSize }px`,
		'--etabs-acc-icon-gap': `${ accIconGap }px`,
		'--etabs-acc-color': accTextColor,
		'--etabs-acc-hover-color': accTextHoverColor,
		'--etabs-acc-active-color': accTextActiveColor,
		'--etabs-acc-bg': accBgColor,
		'--etabs-acc-hover-bg': accBgHoverColor,
		'--etabs-acc-active-bg': accBgActiveColor,
		'--etabs-acc-border': accBorderColor,
		'--etabs-acc-hover-border': accBorderHoverColor,
		'--etabs-acc-active-border': accBorderActiveColor,
		'--etabs-acc-icon-color': accIconColor,
		'--etabs-acc-icon-active-col': accIconActiveColor,
		'--etabs-panel-pad-current': `${ currentPanelPadding }px`,
		'--etabs-panel-bg': panelBgColor,
		'--etabs-panel-border': panelBorderColor,
		'--etabs-panel-bw': `${ panelBorderWidth }px`,
		'--etabs-panel-radius': `${ panelBorderRadius }px`,
		'--etabs-duration': `${ transitionDuration }ms`,
	};

	const rootClasses = [
		'etabs-editor-root',
		`etabs-preview-${ activeMode }`,
		`etabs-align-${ tabAlignment }`,
		`etabs-vpos-${ verticalNavPosition }`,
		`etabs-icon-style-${ accIconStyle }`,
		`etabs-icon-pos-${ accIconPosition }`,
		showNavBorder ? 'etabs-has-nav-border' : '',
		accPanelDivider ? 'etabs-has-acc-divider' : '',
		tabIndicatorHeight > 0 ? 'etabs-has-indicator' : '',
	]
		.filter( Boolean )
		.join( ' ' );

	const safeUid =
		String( clientId || 'etabs' ).replace( /[^a-zA-Z0-9_-]/g, '' ) ||
		'etabs';

	const blockProps = useBlockProps( {
		className: rootClasses,
		style: styleVars,
		'data-etabs-uid': safeUid,
	} );

	const innerBlocksProps = useInnerBlocksProps(
		{
			className: 'etabs-editor-panels',
			style:
				activeMode === 'accordion'
					? { order: activeIndex * 2 + 1 }
					: undefined,
		},
		{
			allowedBlocks: [ 'elementary/tab-item' ],
			template: DEFAULT_TABS_TEMPLATE,
			templateLock: false,
			renderAppender: false,
		}
	);

	const scopedColorCss = buildEditorScopedColorCss( safeUid, {
		tabTextColor,
		tabTextHoverColor,
		tabTextActiveColor,
		accTextColor,
		accTextHoverColor,
		accTextActiveColor,
		accIconColor,
		accIconActiveColor,
	} );

	const inactiveCssRules = childBlocks
		.filter( ( b ) => b.clientId !== effectiveActiveId )
		.map(
			( b ) =>
				`[data-etabs-client-id="${ b.clientId }"] { display: none !important; }`
		)
		.join( '\n' );

	const editorDynamicCss = [ scopedColorCss, inactiveCssRules ]
		.filter( Boolean )
		.join( '\n' );

	const defaultTabSelectOptions = childBlocks.map( ( b, idx ) => {
		const rawTitle = b.attributes?.title?.trim();
		const labelTitle =
			rawTitle ||
			sprintf(
				/* translators: %d: sequential tab number. */
				__( 'Tab %d', 'elementary-tabs' ),
				idx + 1
			);
		return {
			label: `${ idx + 1 }. ${ labelTitle }`,
			value: String( idx ),
		};
	} );

	const anyHorizontal =
		layoutDesktop === 'horizontal' ||
		layoutTablet === 'horizontal' ||
		layoutMobile === 'horizontal';
	const anyVertical =
		layoutDesktop === 'vertical' ||
		layoutTablet === 'vertical' ||
		layoutMobile === 'vertical';

	return (
		<>
			<InspectorControls>
				<PanelBody
					title={ __(
						'Responsive Modes (D / T / M)',
						'elementary-tabs'
					) }
					initialOpen={ true }
				>
					<SelectControl
						label={ __( 'Desktop (1025px+)', 'elementary-tabs' ) }
						value={ layoutDesktop }
						options={ LAYOUT_OPTIONS }
						onChange={ ( val ) => {
							setAttributes( { layoutDesktop: val } );
							setPreviewDevice( 'desktop' );
						} }
					/>
					<SelectControl
						label={ __(
							'Tablet (768px – 1024px)',
							'elementary-tabs'
						) }
						value={ layoutTablet }
						options={ LAYOUT_OPTIONS }
						onChange={ ( val ) => {
							setAttributes( { layoutTablet: val } );
							setPreviewDevice( 'tablet' );
						} }
					/>
					<SelectControl
						label={ __( 'Mobile (0 – 767px)', 'elementary-tabs' ) }
						value={ layoutMobile }
						options={ LAYOUT_OPTIONS }
						onChange={ ( val ) => {
							setAttributes( { layoutMobile: val } );
							setPreviewDevice( 'mobile' );
						} }
					/>

					{ anyHorizontal && (
						<SelectControl
							label={ __(
								'Horizontal Tab Alignment',
								'elementary-tabs'
							) }
							value={ tabAlignment }
							options={ [
								{
									label: __( 'Left', 'elementary-tabs' ),
									value: 'left',
								},
								{
									label: __( 'Center', 'elementary-tabs' ),
									value: 'center',
								},
								{
									label: __( 'Right', 'elementary-tabs' ),
									value: 'right',
								},
								{
									label: __(
										'Stretch Equal Width',
										'elementary-tabs'
									),
									value: 'stretch',
								},
							] }
							onChange={ ( val ) =>
								setAttributes( { tabAlignment: val } )
							}
						/>
					) }

					{ anyVertical && (
						<>
							<SelectControl
								label={ __(
									'Vertical Nav Position',
									'elementary-tabs'
								) }
								value={ verticalNavPosition }
								options={ [
									{
										label: __(
											'Left Column',
											'elementary-tabs'
										),
										value: 'left',
									},
									{
										label: __(
											'Right Column',
											'elementary-tabs'
										),
										value: 'right',
									},
								] }
								onChange={ ( val ) =>
									setAttributes( {
										verticalNavPosition: val,
									} )
								}
							/>
							<RangeControl
								label={ __(
									'Vertical Nav Width (px)',
									'elementary-tabs'
								) }
								value={ verticalNavWidth }
								min={ 140 }
								max={ 520 }
								onChange={ ( val ) =>
									setAttributes( { verticalNavWidth: val } )
								}
							/>
							<RangeControl
								label={ __(
									'Vertical Nav-to-Panel Gap (px)',
									'elementary-tabs'
								) }
								value={ verticalGap }
								min={ 0 }
								max={ 80 }
								onChange={ ( val ) =>
									setAttributes( { verticalGap: val } )
								}
							/>
						</>
					) }
				</PanelBody>

				<PanelBody
					title={ __( 'Behavior & Mobile UX', 'elementary-tabs' ) }
					initialOpen={ false }
				>
					{ defaultTabSelectOptions.length > 0 && (
						<SelectControl
							label={ __(
								'Default Active Tab (Tabs Mode)',
								'elementary-tabs'
							) }
							value={ String(
								Math.min(
									defaultTabSelectOptions.length - 1,
									Math.max( 0, defaultActiveTab || 0 )
								)
							) }
							options={ defaultTabSelectOptions }
							onChange={ ( val ) =>
								setAttributes( {
									defaultActiveTab: parseInt( val, 10 ) || 0,
								} )
							}
						/>
					) }

					<SelectControl
						label={ __(
							'Accordion Initial State',
							'elementary-tabs'
						) }
						value={ mobileInitialState }
						options={ [
							{
								label: __(
									'All Closed (Clean Stack)',
									'elementary-tabs'
								),
								value: 'closed',
							},
							{
								label: __(
									'First Item Open',
									'elementary-tabs'
								),
								value: 'first',
							},
							{
								label: __(
									'Match Default Active Tab',
									'elementary-tabs'
								),
								value: 'default',
							},
						] }
						onChange={ ( val ) =>
							setAttributes( { mobileInitialState: val } )
						}
					/>

					<ToggleControl
						label={ __(
							'Allow Multiple Accordion Items Open',
							'elementary-tabs'
						) }
						checked={ accordionMultipleOpen }
						onChange={ ( val ) =>
							setAttributes( { accordionMultipleOpen: val } )
						}
					/>

					<ToggleControl
						label={ __(
							'Allow Closing Active Accordion Item on Click',
							'elementary-tabs'
						) }
						checked={ accordionToggleClose }
						onChange={ ( val ) =>
							setAttributes( { accordionToggleClose: val } )
						}
					/>

					<ToggleControl
						label={ __(
							'Enable URL #hash Deep-Linking',
							'elementary-tabs'
						) }
						checked={ enableUrlHash }
						onChange={ ( val ) =>
							setAttributes( { enableUrlHash: val } )
						}
					/>

					<ToggleControl
						label={ __(
							'Auto-Scroll to Header on Mobile Open',
							'elementary-tabs'
						) }
						checked={ scrollToActiveMobile }
						onChange={ ( val ) =>
							setAttributes( { scrollToActiveMobile: val } )
						}
					/>

					{ scrollToActiveMobile && (
						<RangeControl
							label={ __(
								'Sticky Header Scroll Offset (px)',
								'elementary-tabs'
							) }
							value={ scrollOffset }
							min={ 0 }
							max={ 300 }
							onChange={ ( val ) =>
								setAttributes( { scrollOffset: val } )
							}
						/>
					) }

					<RangeControl
						label={ __(
							'Transition Duration (ms)',
							'elementary-tabs'
						) }
						value={ transitionDuration }
						min={ 0 }
						max={ 800 }
						step={ 20 }
						onChange={ ( val ) =>
							setAttributes( { transitionDuration: val } )
						}
					/>
				</PanelBody>
			</InspectorControls>

			<InspectorControls group="styles">
				<PanelBody
					title={ __(
						'Tabs Bar Styling & Colors',
						'elementary-tabs'
					) }
					initialOpen={ true }
				>
					<RangeControl
						label={ __(
							'Gap Between Tabs (px)',
							'elementary-tabs'
						) }
						value={ tabGap }
						min={ 0 }
						max={ 48 }
						onChange={ ( val ) => setAttributes( { tabGap: val } ) }
					/>
					<RangeControl
						label={ __(
							'Bottom Margin Below Tab Bar (px)',
							'elementary-tabs'
						) }
						value={ tabNavMarginBottom }
						min={ 0 }
						max={ 64 }
						onChange={ ( val ) =>
							setAttributes( { tabNavMarginBottom: val } )
						}
					/>
					<RangeControl
						label={ __(
							'Tab Vertical Padding (px)',
							'elementary-tabs'
						) }
						value={ tabPaddingY }
						min={ 4 }
						max={ 40 }
						onChange={ ( val ) =>
							setAttributes( { tabPaddingY: val } )
						}
					/>
					<RangeControl
						label={ __(
							'Tab Horizontal Padding (px)',
							'elementary-tabs'
						) }
						value={ tabPaddingX }
						min={ 6 }
						max={ 56 }
						onChange={ ( val ) =>
							setAttributes( { tabPaddingX: val } )
						}
					/>
					<RangeControl
						label={ __(
							'Tab Font Size – Desktop (px)',
							'elementary-tabs'
						) }
						value={ tabFontSizeDesktop }
						min={ 12 }
						max={ 32 }
						onChange={ ( val ) =>
							setAttributes( { tabFontSizeDesktop: val } )
						}
					/>
					<RangeControl
						label={ __(
							'Tab Font Size – Tablet (px)',
							'elementary-tabs'
						) }
						value={ tabFontSizeTablet }
						min={ 12 }
						max={ 30 }
						onChange={ ( val ) =>
							setAttributes( { tabFontSizeTablet: val } )
						}
					/>
					<SelectControl
						label={ __( 'Tab Font Weight', 'elementary-tabs' ) }
						value={ tabFontWeight }
						options={ FONT_WEIGHT_OPTIONS }
						onChange={ ( val ) =>
							setAttributes( { tabFontWeight: val } )
						}
					/>
					<RangeControl
						label={ __(
							'Tab Border Width (px)',
							'elementary-tabs'
						) }
						value={ tabBorderWidth }
						min={ 0 }
						max={ 6 }
						onChange={ ( val ) =>
							setAttributes( { tabBorderWidth: val } )
						}
					/>
					<RangeControl
						label={ __(
							'Tab Border Radius (px)',
							'elementary-tabs'
						) }
						value={ tabBorderRadius }
						min={ 0 }
						max={ 50 }
						onChange={ ( val ) =>
							setAttributes( { tabBorderRadius: val } )
						}
					/>
					<RangeControl
						label={ __(
							'Active Bottom Indicator Bar (px)',
							'elementary-tabs'
						) }
						value={ tabIndicatorHeight }
						min={ 0 }
						max={ 8 }
						onChange={ ( val ) =>
							setAttributes( { tabIndicatorHeight: val } )
						}
					/>
					<ToggleControl
						label={ __(
							'Show Full Bottom Line Under Tab Bar',
							'elementary-tabs'
						) }
						checked={ showNavBorder }
						onChange={ ( val ) =>
							setAttributes( { showNavBorder: val } )
						}
					/>

					<div className="etabs-color-section">
						<ColorRow
							label={ __( 'Tab Text', 'elementary-tabs' ) }
							value={ tabTextColor }
							fallback="#374151"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { tabTextColor: val } )
							}
						/>
						<ColorRow
							label={ __(
								'Tab Text (Hover)',
								'elementary-tabs'
							) }
							value={ tabTextHoverColor }
							fallback="#111827"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { tabTextHoverColor: val } )
							}
						/>
						<ColorRow
							label={ __(
								'Tab Text (Active)',
								'elementary-tabs'
							) }
							value={ tabTextActiveColor }
							fallback="#FFFFFF"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { tabTextActiveColor: val } )
							}
						/>
						<ColorRow
							label={ __( 'Tab Background', 'elementary-tabs' ) }
							value={ tabBgColor }
							fallback="transparent"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { tabBgColor: val } )
							}
						/>
						<ColorRow
							label={ __(
								'Tab Background (Hover)',
								'elementary-tabs'
							) }
							value={ tabBgHoverColor }
							fallback="#F3F4F6"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { tabBgHoverColor: val } )
							}
						/>
						<ColorRow
							label={ __(
								'Tab Background (Active)',
								'elementary-tabs'
							) }
							value={ tabBgActiveColor }
							fallback="#111827"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { tabBgActiveColor: val } )
							}
						/>
						<ColorRow
							label={ __( 'Tab Border', 'elementary-tabs' ) }
							value={ tabBorderColor }
							fallback="#E5E7EB"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { tabBorderColor: val } )
							}
						/>
						<ColorRow
							label={ __(
								'Tab Border (Hover)',
								'elementary-tabs'
							) }
							value={ tabBorderHoverColor }
							fallback="#D1D5DB"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { tabBorderHoverColor: val } )
							}
						/>
						<ColorRow
							label={ __(
								'Tab Border (Active)',
								'elementary-tabs'
							) }
							value={ tabBorderActiveColor }
							fallback="#111827"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { tabBorderActiveColor: val } )
							}
						/>
						{ tabIndicatorHeight > 0 && (
							<ColorRow
								label={ __(
									'Active Indicator Color',
									'elementary-tabs'
								) }
								value={ tabIndicatorColor }
								fallback="#111827"
								colors={ colorPalettes }
								onChange={ ( val ) =>
									setAttributes( { tabIndicatorColor: val } )
								}
							/>
						) }
						{ showNavBorder && (
							<ColorRow
								label={ __(
									'Tab Bar Bottom Line Color',
									'elementary-tabs'
								) }
								value={ navBorderColor }
								fallback="#E5E7EB"
								colors={ colorPalettes }
								onChange={ ( val ) =>
									setAttributes( { navBorderColor: val } )
								}
							/>
						) }
					</div>
				</PanelBody>

				<PanelBody
					title={ __(
						'Accordion & Icon Styling',
						'elementary-tabs'
					) }
					initialOpen={ false }
				>
					<SelectControl
						label={ __(
							'Accordion Icon Style',
							'elementary-tabs'
						) }
						value={ accIconStyle }
						options={ [
							{
								label: __(
									'+ to × (Smooth Rotate)',
									'elementary-tabs'
								),
								value: 'plus-x',
							},
							{
								label: __(
									'+ to − (Plus / Minus)',
									'elementary-tabs'
								),
								value: 'plus-minus',
							},
							{
								label: __( 'Chevron Arrow', 'elementary-tabs' ),
								value: 'chevron',
							},
							{
								label: __( 'No Icon', 'elementary-tabs' ),
								value: 'none',
							},
						] }
						onChange={ ( val ) =>
							setAttributes( { accIconStyle: val } )
						}
					/>

					{ accIconStyle !== 'none' && (
						<>
							<SelectControl
								label={ __(
									'Icon Position',
									'elementary-tabs'
								) }
								value={ accIconPosition }
								options={ [
									{
										label: __(
											'Left of Title',
											'elementary-tabs'
										),
										value: 'left',
									},
									{
										label: __(
											'Right of Title',
											'elementary-tabs'
										),
										value: 'right',
									},
								] }
								onChange={ ( val ) =>
									setAttributes( { accIconPosition: val } )
								}
							/>
							<RangeControl
								label={ __(
									'Icon Size (px)',
									'elementary-tabs'
								) }
								value={ accIconSize }
								min={ 14 }
								max={ 40 }
								onChange={ ( val ) =>
									setAttributes( { accIconSize: val } )
								}
							/>
							<RangeControl
								label={ __(
									'Icon Stroke Thickness',
									'elementary-tabs'
								) }
								value={ accIconStrokeWidth }
								min={ 1 }
								max={ 4 }
								step={ 0.25 }
								onChange={ ( val ) =>
									setAttributes( { accIconStrokeWidth: val } )
								}
							/>
							<RangeControl
								label={ __(
									'Space Between Icon & Title (px)',
									'elementary-tabs'
								) }
								value={ accIconGap }
								min={ 6 }
								max={ 36 }
								onChange={ ( val ) =>
									setAttributes( { accIconGap: val } )
								}
							/>
						</>
					) }

					<RangeControl
						label={ __(
							'Gap Between Accordion Items (px)',
							'elementary-tabs'
						) }
						value={ accGap }
						min={ 0 }
						max={ 40 }
						onChange={ ( val ) => setAttributes( { accGap: val } ) }
					/>
					<RangeControl
						label={ __(
							'Accordion Header Vertical Padding (px)',
							'elementary-tabs'
						) }
						value={ accPaddingY }
						min={ 6 }
						max={ 40 }
						onChange={ ( val ) =>
							setAttributes( { accPaddingY: val } )
						}
					/>
					<RangeControl
						label={ __(
							'Accordion Header Horizontal Padding (px)',
							'elementary-tabs'
						) }
						value={ accPaddingX }
						min={ 8 }
						max={ 48 }
						onChange={ ( val ) =>
							setAttributes( { accPaddingX: val } )
						}
					/>
					<RangeControl
						label={ __(
							'Accordion Font Size (px)',
							'elementary-tabs'
						) }
						value={ accFontSize }
						min={ 13 }
						max={ 30 }
						onChange={ ( val ) =>
							setAttributes( { accFontSize: val } )
						}
					/>
					<SelectControl
						label={ __(
							'Accordion Font Weight',
							'elementary-tabs'
						) }
						value={ accFontWeight }
						options={ FONT_WEIGHT_OPTIONS }
						onChange={ ( val ) =>
							setAttributes( { accFontWeight: val } )
						}
					/>
					<RangeControl
						label={ __(
							'Accordion Border Width (px)',
							'elementary-tabs'
						) }
						value={ accBorderWidth }
						min={ 0 }
						max={ 6 }
						onChange={ ( val ) =>
							setAttributes( { accBorderWidth: val } )
						}
					/>
					<RangeControl
						label={ __(
							'Accordion Border Radius (px)',
							'elementary-tabs'
						) }
						value={ accBorderRadius }
						min={ 0 }
						max={ 40 }
						onChange={ ( val ) =>
							setAttributes( { accBorderRadius: val } )
						}
					/>
					<ToggleControl
						label={ __(
							'Show Divider Line Above Open Content',
							'elementary-tabs'
						) }
						checked={ accPanelDivider }
						onChange={ ( val ) =>
							setAttributes( { accPanelDivider: val } )
						}
					/>

					<div className="etabs-color-section">
						<ColorRow
							label={ __( 'Accordion Text', 'elementary-tabs' ) }
							value={ accTextColor }
							fallback="#111827"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { accTextColor: val } )
							}
						/>
						<ColorRow
							label={ __(
								'Accordion Text (Hover)',
								'elementary-tabs'
							) }
							value={ accTextHoverColor }
							fallback="#111827"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { accTextHoverColor: val } )
							}
						/>
						<ColorRow
							label={ __(
								'Accordion Text (Open)',
								'elementary-tabs'
							) }
							value={ accTextActiveColor }
							fallback="#111827"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { accTextActiveColor: val } )
							}
						/>
						<ColorRow
							label={ __(
								'Accordion Background',
								'elementary-tabs'
							) }
							value={ accBgColor }
							fallback="transparent"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { accBgColor: val } )
							}
						/>
						<ColorRow
							label={ __(
								'Accordion Background (Hover)',
								'elementary-tabs'
							) }
							value={ accBgHoverColor }
							fallback="rgba(0, 0, 0, 0.03)"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { accBgHoverColor: val } )
							}
						/>
						<ColorRow
							label={ __(
								'Accordion Background (Open)',
								'elementary-tabs'
							) }
							value={ accBgActiveColor }
							fallback="transparent"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { accBgActiveColor: val } )
							}
						/>
						<ColorRow
							label={ __(
								'Accordion Border',
								'elementary-tabs'
							) }
							value={ accBorderColor }
							fallback="#D1D5DB"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { accBorderColor: val } )
							}
						/>
						<ColorRow
							label={ __(
								'Accordion Border (Hover)',
								'elementary-tabs'
							) }
							value={ accBorderHoverColor }
							fallback="#9CA3AF"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { accBorderHoverColor: val } )
							}
						/>
						<ColorRow
							label={ __(
								'Accordion Border (Open)',
								'elementary-tabs'
							) }
							value={ accBorderActiveColor }
							fallback="#111827"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { accBorderActiveColor: val } )
							}
						/>
						<ColorRow
							label={ __( 'Icon Color', 'elementary-tabs' ) }
							value={ accIconColor }
							fallback="currentColor"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { accIconColor: val } )
							}
						/>
						<ColorRow
							label={ __(
								'Icon Color (Open)',
								'elementary-tabs'
							) }
							value={ accIconActiveColor }
							fallback="currentColor"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { accIconActiveColor: val } )
							}
						/>
					</div>
				</PanelBody>

				<PanelBody
					title={ __( 'Content Panel Styling', 'elementary-tabs' ) }
					initialOpen={ false }
				>
					<RangeControl
						label={ __(
							'Panel Padding – Desktop (px)',
							'elementary-tabs'
						) }
						value={ panelPaddingDesktop }
						min={ 0 }
						max={ 96 }
						onChange={ ( val ) =>
							setAttributes( { panelPaddingDesktop: val } )
						}
					/>
					<RangeControl
						label={ __(
							'Panel Padding – Tablet (px)',
							'elementary-tabs'
						) }
						value={ panelPaddingTablet }
						min={ 0 }
						max={ 80 }
						onChange={ ( val ) =>
							setAttributes( { panelPaddingTablet: val } )
						}
					/>
					<RangeControl
						label={ __(
							'Panel Padding – Mobile (px)',
							'elementary-tabs'
						) }
						value={ panelPaddingMobile }
						min={ 0 }
						max={ 64 }
						onChange={ ( val ) =>
							setAttributes( { panelPaddingMobile: val } )
						}
					/>
					<RangeControl
						label={ __(
							'Panel Border Width (px)',
							'elementary-tabs'
						) }
						value={ panelBorderWidth }
						min={ 0 }
						max={ 6 }
						onChange={ ( val ) =>
							setAttributes( { panelBorderWidth: val } )
						}
					/>
					<RangeControl
						label={ __(
							'Panel Border Radius (px)',
							'elementary-tabs'
						) }
						value={ panelBorderRadius }
						min={ 0 }
						max={ 48 }
						onChange={ ( val ) =>
							setAttributes( { panelBorderRadius: val } )
						}
					/>
					<div className="etabs-color-section">
						<ColorRow
							label={ __(
								'Panel Background',
								'elementary-tabs'
							) }
							value={ panelBgColor }
							fallback="transparent"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { panelBgColor: val } )
							}
						/>
						<ColorRow
							label={ __(
								'Panel Border Color',
								'elementary-tabs'
							) }
							value={ panelBorderColor }
							fallback="#E5E7EB"
							colors={ colorPalettes }
							onChange={ ( val ) =>
								setAttributes( { panelBorderColor: val } )
							}
						/>
					</div>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				{ editorDynamicCss && <style>{ editorDynamicCss }</style> }

				<div className="etabs-editor-topbar">
					<div className="etabs-editor-topbar__left">
						<span className="etabs-editor-badge">
							{ __( 'Elementary Tabs', 'elementary-tabs' ) }
						</span>
						<DeviceSelector
							value={ previewDevice }
							onChange={ setPreviewDevice }
						/>
						<span className="etabs-editor-mode-hint">
							{ activeMode === 'accordion'
								? __( 'Accordion View', 'elementary-tabs' )
								: activeMode === 'vertical'
								? __( 'Vertical Tabs', 'elementary-tabs' )
								: __( 'Horizontal Tabs', 'elementary-tabs' ) }
						</span>
					</div>

					<div className="etabs-editor-topbar__actions">
						<Button
							variant="secondary"
							size="small"
							onClick={ handleMovePrev }
							disabled={ activeIndex <= 0 }
							label={ __(
								'Move Active Tab Back',
								'elementary-tabs'
							) }
						>
							←
						</Button>
						<Button
							variant="secondary"
							size="small"
							onClick={ handleMoveNext }
							disabled={ activeIndex >= childBlocks.length - 1 }
							label={ __(
								'Move Active Tab Forward',
								'elementary-tabs'
							) }
						>
							→
						</Button>
						<Button
							variant="secondary"
							size="small"
							isDestructive={ true }
							onClick={ handleRemoveActive }
							disabled={ childBlocks.length <= 1 }
						>
							{ __( 'Remove Tab', 'elementary-tabs' ) }
						</Button>
						<Button
							variant="primary"
							size="small"
							onClick={ handleAddTab }
						>
							{ __( '+ Add Tab', 'elementary-tabs' ) }
						</Button>
					</div>
				</div>

				<div className="etabs-editor-stage">
					{ activeMode !== 'accordion' ? (
						<div className="etabs-nav" role="tablist">
							{ childBlocks.map( ( child, idx ) => {
								const isCurrent =
									child.clientId === effectiveActiveId;
								const itemTitle =
									child.attributes?.title?.trim() ||
									sprintf(
										/* translators: %d: sequential tab number. */
										__( 'Tab %d', 'elementary-tabs' ),
										idx + 1
									);
								const itemSub =
									child.attributes?.subtitle?.trim() || '';

								return (
									<button
										key={ child.clientId }
										type="button"
										className={ `etabs-tab-btn${
											isCurrent ? ' is-active' : ''
										}` }
										onClick={ () =>
											setActiveClientId( child.clientId )
										}
									>
										<span className="etabs-tab-label">
											{ itemTitle }
										</span>
										{ itemSub && (
											<span className="etabs-tab-subtitle">
												{ itemSub }
											</span>
										) }
									</button>
								);
							} ) }
						</div>
					) : (
						childBlocks.map( ( child, idx ) => {
							const isCurrent =
								child.clientId === effectiveActiveId;
							const itemTitle =
								child.attributes?.title?.trim() ||
								sprintf(
									/* translators: %d: sequential tab number. */
									__( 'Tab %d', 'elementary-tabs' ),
									idx + 1
								);
							const itemSub =
								child.attributes?.subtitle?.trim() || '';

							return (
								<button
									key={ child.clientId }
									type="button"
									style={ { order: idx * 2 } }
									className={ `etabs-acc-btn etabs-editor-acc-trigger${
										isCurrent ? ' is-open' : ''
									}` }
									onClick={ () =>
										setActiveClientId( child.clientId )
									}
								>
									{ accIconPosition === 'left' && (
										<AccordionIconPreview
											iconStyle={ accIconStyle }
											strokeWidth={ accIconStrokeWidth }
										/>
									) }
									<span className="etabs-acc-heading">
										<span className="etabs-acc-title">
											{ itemTitle }
										</span>
										{ itemSub && (
											<span className="etabs-acc-subtitle">
												{ itemSub }
											</span>
										) }
									</span>
									{ accIconPosition === 'right' && (
										<AccordionIconPreview
											iconStyle={ accIconStyle }
											strokeWidth={ accIconStrokeWidth }
										/>
									) }
								</button>
							);
						} )
					) }

					<div key="etabs-inner-panels" { ...innerBlocksProps } />
				</div>
			</div>
		</>
	);
}