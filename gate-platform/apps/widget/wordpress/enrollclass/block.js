/* EnrollClass schedule block (editor side). Plain JavaScript on purpose: no build step. */
( function ( wp ) {
	var el = wp.element.createElement;
	var __ = wp.i18n.__;
	var blockEditor = wp.blockEditor;
	var components = wp.components;
	var config = window.enrollclassBlock || { ready: true, settingsUrl: '' };

	wp.blocks.registerBlockType( 'enrollclass/schedule', {
		edit: function ( props ) {
			var a = props.attributes;
			var set = function ( key ) {
				return function ( value ) {
					var next = {};
					next[ key ] = value;
					props.setAttributes( next );
				};
			};
			var summary = a.course
				? __( 'Dates of the course', 'enrollclass' ) + ' “' + a.course + '”'
				: __( 'All your classes, as a list and calendar with registration', 'enrollclass' );

			return el(
				wp.element.Fragment,
				null,
				el(
					blockEditor.InspectorControls,
					null,
					el(
						components.PanelBody,
						{ title: __( 'Schedule', 'enrollclass' ), initialOpen: true },
						el( components.TextControl, {
							label: __( 'Course address', 'enrollclass' ),
							help: __( 'Leave empty to show every class. For one course, enter the last part of its EnrollClass page, for example leading-safe.', 'enrollclass' ),
							value: a.course,
							onChange: function ( value ) {
								props.setAttributes( { course: value.toLowerCase().replace( /[^a-z0-9-]/g, '' ) } );
							},
						} ),
						el( components.TextControl, {
							label: __( 'Heading', 'enrollclass' ),
							help: __( 'Leave empty for “Schedules”.', 'enrollclass' ),
							value: a.title,
							onChange: set( 'title' ),
						} ),
						el( components.SelectControl, {
							label: __( 'Language', 'enrollclass' ),
							value: a.lang,
							options: [
								{ label: __( 'Same as in Settings → EnrollClass', 'enrollclass' ), value: '' },
								{ label: 'English', value: 'en' },
								{ label: 'Français', value: 'fr' },
								{ label: 'Español', value: 'es' },
							],
							onChange: set( 'lang' ),
						} ),
						el( components.ToggleControl, {
							label: __( 'Hide the next-date card', 'enrollclass' ),
							checked: !! a.hideSidebar,
							onChange: set( 'hideSidebar' ),
						} )
					)
				),
				el(
					'div',
					blockEditor.useBlockProps( {
						style: { border: '1px solid #d0d7de', borderRadius: '12px', padding: '24px', background: '#fff', color: '#0b1320' },
					} ),
					el( 'strong', { style: { display: 'block', fontSize: '18px', marginBottom: '6px' } }, a.title || __( 'EnrollClass schedule', 'enrollclass' ) ),
					el( 'span', { style: { display: 'block', color: '#57606a' } }, summary ),
					el(
						'span',
						{ style: { display: 'block', marginTop: '10px', fontSize: '13px', color: config.ready ? '#57606a' : '#b45309' } },
						config.ready
							? __( 'The live schedule shows on the published page and in the preview.', 'enrollclass' )
							: __( 'Add your organization ID in Settings → EnrollClass to show your classes.', 'enrollclass' )
					)
				)
			);
		},
		save: function () {
			return null;
		},
	} );
} )( window.wp );
