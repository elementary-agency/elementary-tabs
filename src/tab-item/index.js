import { registerBlockType } from '@wordpress/blocks';
import { __ } from '@wordpress/i18n';
import {
	useBlockProps,
	InnerBlocks,
	InspectorControls,
} from '@wordpress/block-editor';
import { PanelBody, TextControl } from '@wordpress/components';
import metadata from './block.json';

const ITEM_TEMPLATE = [
	[
		'core/paragraph',
		{
			placeholder: __(
				'Add tab content here (headings, paragraphs, lists, buttons, images, or galleries)…',
				'elementary-tabs'
			),
		},
	],
];

function EditTabItem( { attributes, setAttributes, clientId } ) {
	const { title, subtitle, anchorSlug } = attributes;

	const blockProps = useBlockProps( {
		className: 'etabs-editor-item',
		'data-etabs-client-id': clientId,
	} );

	return (
		<>
			<InspectorControls>
				<PanelBody
					title={ __( 'Tab Item Settings', 'elementary-tabs' ) }
					initialOpen={ true }
				>
					<TextControl
						label={ __( 'Tab / Accordion Title', 'elementary-tabs' ) }
						value={ title }
						onChange={ ( val ) => setAttributes( { title: val } ) }
						placeholder={ __( 'e.g. Brand Development & Strategy', 'elementary-tabs' ) }
					/>
					<TextControl
						label={ __( 'Optional Subtitle', 'elementary-tabs' ) }
						value={ subtitle }
						onChange={ ( val ) => setAttributes( { subtitle: val } ) }
						placeholder={ __( 'Optional short subtitle', 'elementary-tabs' ) }
					/>
					<TextControl
						label={ __( 'Custom URL Hash (#slug)', 'elementary-tabs' ) }
						value={ anchorSlug }
						onChange={ ( val ) => setAttributes( { anchorSlug: val } ) }
						placeholder={ __( 'e.g. brand-strategy', 'elementary-tabs' ) }
						help={ __(
							'Optional URL #hash for direct linking. Automatically generated from the title if left empty.',
							'elementary-tabs'
						) }
					/>
				</PanelBody>
			</InspectorControls>

			<div { ...blockProps }>
				<div className="etabs-editor-item-fields">
					<div className="etabs-editor-field">
						<label className="etabs-editor-field__label">
							{ __( 'Tab / Accordion Heading', 'elementary-tabs' ) }
						</label>
						<input
							type="text"
							className="etabs-editor-field__input"
							value={ title }
							onChange={ ( e ) =>
								setAttributes( { title: e.target.value } )
							}
							placeholder={ __(
								'Enter tab heading…',
								'elementary-tabs'
							) }
						/>
					</div>
					<div className="etabs-editor-field etabs-editor-field--sub">
						<label className="etabs-editor-field__label">
							{ __( 'Subtitle (Optional)', 'elementary-tabs' ) }
						</label>
						<input
							type="text"
							className="etabs-editor-field__input"
							value={ subtitle }
							onChange={ ( e ) =>
								setAttributes( { subtitle: e.target.value } )
							}
							placeholder={ __( 'Optional…', 'elementary-tabs' ) }
						/>
					</div>
				</div>

				<div className="etabs-editor-item-body">
					<InnerBlocks
						template={ ITEM_TEMPLATE }
						templateLock={ false }
						renderAppender={ InnerBlocks.ButtonBlockAppender }
					/>
				</div>
			</div>
		</>
	);
}

registerBlockType( metadata.name, {
	edit: EditTabItem,
	save: () => <InnerBlocks.Content />,
} );