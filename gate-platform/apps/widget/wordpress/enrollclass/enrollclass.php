<?php
/**
 * Plugin Name:       EnrollClass
 * Plugin URI:        https://enrollclass.com/help/share-and-embed
 * Description:       Show your EnrollClass class schedule, calendar and registration on your WordPress site, with a block or the [enrollclass] shortcode.
 * Version:           1.0.0
 * Requires at least: 6.0
 * Requires PHP:      7.4
 * Author:            EnrollClass
 * Author URI:        https://enrollclass.com
 * License:           GPL-2.0-or-later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       enrollclass
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'ENROLLCLASS_VERSION', '1.0.0' );
define( 'ENROLLCLASS_DEFAULT_API', 'https://api.enrollclass.com' );
define( 'ENROLLCLASS_OPTION', 'enrollclass_settings' );

/**
 * The saved settings, with defaults.
 *
 * @return array{org:string,api:string,ink:string,accent:string,lang:string}
 */
function enrollclass_settings() {
	$saved = get_option( ENROLLCLASS_OPTION, array() );
	return wp_parse_args(
		is_array( $saved ) ? $saved : array(),
		array(
			'org'    => '',
			'api'    => ENROLLCLASS_DEFAULT_API,
			'ink'    => '',
			'accent' => '',
			'lang'   => '',
		)
	);
}

/** An organization id as EnrollClass writes it (org_…), or ''. */
function enrollclass_clean_org( $value ) {
	$value = trim( (string) $value );
	return preg_match( '/^[A-Za-z0-9_-]{1,64}$/', $value ) ? $value : '';
}

/** A course address as shown in the dashboard (leading-safe), or ''. */
function enrollclass_clean_slug( $value ) {
	$value = strtolower( trim( (string) $value ) );
	return preg_match( '/^[a-z0-9-]{1,120}$/', $value ) ? $value : '';
}

/** A date id (evt_…), or ''. */
function enrollclass_clean_id( $value ) {
	$value = trim( (string) $value );
	return preg_match( '/^[A-Za-z0-9_-]{1,64}$/', $value ) ? $value : '';
}

/** 'en', 'fr' or 'es'; '' follows the site's own language. */
function enrollclass_clean_lang( $value ) {
	$value = strtolower( substr( trim( (string) $value ), 0, 2 ) );
	return in_array( $value, array( 'en', 'fr', 'es' ), true ) ? $value : '';
}

/** The API address: https only, no trailing slash. Anything else falls back to EnrollClass. */
function enrollclass_clean_api( $value ) {
	$value = untrailingslashit( esc_url_raw( trim( (string) $value ), array( 'https' ) ) );
	return '' === $value ? ENROLLCLASS_DEFAULT_API : $value;
}

function enrollclass_clean_colour( $value ) {
	$colour = sanitize_hex_color( trim( (string) $value ) );
	return $colour ? $colour : '';
}

/** Settings as they are stored. */
function enrollclass_sanitize_settings( $input ) {
	$input = is_array( $input ) ? $input : array();
	return array(
		'org'    => enrollclass_clean_org( isset( $input['org'] ) ? $input['org'] : '' ),
		'api'    => enrollclass_clean_api( isset( $input['api'] ) ? $input['api'] : '' ),
		'ink'    => enrollclass_clean_colour( isset( $input['ink'] ) ? $input['ink'] : '' ),
		'accent' => enrollclass_clean_colour( isset( $input['accent'] ) ? $input['accent'] : '' ),
		'lang'   => enrollclass_clean_lang( isset( $input['lang'] ) ? $input['lang'] : '' ),
	);
}

/** data-* attributes as HTML, leaving out the empty ones. */
function enrollclass_attributes( array $pairs ) {
	$html = '';
	foreach ( $pairs as $name => $value ) {
		if ( '' === $value || null === $value ) {
			continue;
		}
		$html .= sprintf( ' %s="%s"', $name, esc_attr( $value ) );
	}
	return $html;
}

/** Loads one of the EnrollClass scripts once per page, in the footer. */
function enrollclass_enqueue( $api, $file ) {
	$handle = 'enrollclass-' . $file;
	if ( wp_script_is( $handle, 'enqueued' ) ) {
		return;
	}
	// No version: the script is always the current one, served by EnrollClass.
	wp_enqueue_script( $handle, $api . '/widget/v1/' . $file . '.js', array(), null, array( 'strategy' => 'async', 'in_footer' => true ) );
}

/** Shown in place of the widget until the plugin is set up; only people who can fix it see it. */
function enrollclass_setup_notice() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return '';
	}
	return sprintf(
		'<p class="enrollclass-notice" style="padding:12px 16px;border:1px dashed #b45309;border-radius:8px;color:#7c2d12;background:#fff7ed">%s <a href="%s">%s</a></p>',
		esc_html__( 'EnrollClass: add your organization ID to show your classes here. Only site administrators see this note.', 'enrollclass' ),
		esc_url( admin_url( 'options-general.php?page=enrollclass' ) ),
		esc_html__( 'Open the settings', 'enrollclass' )
	);
}

/**
 * [enrollclass] — the schedule (list and calendar) with registration.
 *
 * Without a course it shows every class you run; with course="leading-safe" that course's dates.
 */
function enrollclass_schedule_shortcode( $atts ) {
	$s    = enrollclass_settings();
	$atts = shortcode_atts(
		array(
			'org'      => $s['org'],
			'course'   => '',
			'title'    => '',
			'lang'     => $s['lang'],
			'ink'      => $s['ink'],
			'accent'   => $s['accent'],
			'sidebar'  => 'on',
			'currency' => '',
		),
		is_array( $atts ) ? $atts : array(),
		'enrollclass'
	);
	$org = enrollclass_clean_org( $atts['org'] );
	if ( '' === $org ) {
		return enrollclass_setup_notice();
	}
	enrollclass_enqueue( $s['api'], 'gate-schedule' );
	$currency = strtoupper( trim( (string) $atts['currency'] ) );
	return '<div data-gate-schedule' . enrollclass_attributes(
		array(
			'data-gate-api'      => $s['api'],
			'data-gate-org'      => $org,
			'data-gate-course'   => enrollclass_clean_slug( $atts['course'] ),
			'data-gate-title'    => sanitize_text_field( $atts['title'] ),
			'data-gate-lang'     => enrollclass_clean_lang( $atts['lang'] ),
			'data-gate-ink'      => enrollclass_clean_colour( $atts['ink'] ),
			'data-gate-accent'   => enrollclass_clean_colour( $atts['accent'] ),
			'data-gate-sidebar'  => in_array( strtolower( (string) $atts['sidebar'] ), array( 'off', 'no', 'false', '0' ), true ) ? 'off' : '',
			'data-gate-currency' => preg_match( '/^[A-Z]{3}$/', $currency ) ? $currency : '',
		)
	) . '></div>';
}

/**
 * [enrollclass_register course="leading-safe"] — the registration form of one course on its own
 * (dates, tickets, checkout). Add event="evt_…" to show a single date.
 */
function enrollclass_register_shortcode( $atts ) {
	$s    = enrollclass_settings();
	$atts = shortcode_atts(
		array(
			'org'      => $s['org'],
			'course'   => '',
			'event'    => '',
			'lang'     => $s['lang'],
			'currency' => '',
		),
		is_array( $atts ) ? $atts : array(),
		'enrollclass_register'
	);
	$org    = enrollclass_clean_org( $atts['org'] );
	$course = enrollclass_clean_slug( $atts['course'] );
	if ( '' === $org ) {
		return enrollclass_setup_notice();
	}
	if ( '' === $course ) {
		return current_user_can( 'edit_posts' ) ? '<p class="enrollclass-notice">' . esc_html__( 'EnrollClass: this shortcode needs a course, for example [enrollclass_register course="leading-safe"].', 'enrollclass' ) . '</p>' : '';
	}
	enrollclass_enqueue( $s['api'], 'gate-widget' );
	$currency = strtoupper( trim( (string) $atts['currency'] ) );
	return '<div data-gate-widget' . enrollclass_attributes(
		array(
			'data-gate-api'      => $s['api'],
			'data-gate-org'      => $org,
			'data-gate-course'   => $course,
			'data-gate-event'    => enrollclass_clean_id( $atts['event'] ),
			'data-gate-lang'     => enrollclass_clean_lang( $atts['lang'] ),
			'data-gate-currency' => preg_match( '/^[A-Z]{3}$/', $currency ) ? $currency : '',
		)
	) . '></div>';
}

/** The block is the schedule shortcode with a settings panel. */
function enrollclass_render_block( $attributes ) {
	$attributes = is_array( $attributes ) ? $attributes : array();
	return enrollclass_schedule_shortcode(
		array_filter(
			array(
				'course'  => isset( $attributes['course'] ) ? $attributes['course'] : '',
				'title'   => isset( $attributes['title'] ) ? $attributes['title'] : '',
				'lang'    => isset( $attributes['lang'] ) ? $attributes['lang'] : '',
				'sidebar' => ! empty( $attributes['hideSidebar'] ) ? 'off' : '',
			),
			'strlen'
		)
	);
}

function enrollclass_init() {
	add_shortcode( 'enrollclass', 'enrollclass_schedule_shortcode' );
	add_shortcode( 'enrollclass_register', 'enrollclass_register_shortcode' );

	if ( ! function_exists( 'register_block_type' ) ) {
		return;
	}
	wp_register_script(
		'enrollclass-block',
		plugins_url( 'block.js', __FILE__ ),
		array( 'wp-blocks', 'wp-element', 'wp-block-editor', 'wp-components', 'wp-i18n' ),
		ENROLLCLASS_VERSION,
		true
	);
	$s = enrollclass_settings();
	wp_add_inline_script(
		'enrollclass-block',
		'window.enrollclassBlock = ' . wp_json_encode(
			array(
				'ready'       => '' !== $s['org'],
				'settingsUrl' => admin_url( 'options-general.php?page=enrollclass' ),
			)
		) . ';',
		'before'
	);
	register_block_type(
		'enrollclass/schedule',
		array(
			'api_version'     => 2,
			'title'           => __( 'EnrollClass schedule', 'enrollclass' ),
			'description'     => __( 'Your upcoming classes as a list and calendar, with registration.', 'enrollclass' ),
			'category'        => 'widgets',
			'icon'            => 'calendar-alt',
			'keywords'        => array( 'classes', 'calendar', 'registration', 'training' ),
			'editor_script'   => 'enrollclass-block',
			'render_callback' => 'enrollclass_render_block',
			'supports'        => array( 'html' => false, 'align' => array( 'wide', 'full' ) ),
			'attributes'      => array(
				'course'      => array( 'type' => 'string', 'default' => '' ),
				'title'       => array( 'type' => 'string', 'default' => '' ),
				'lang'        => array( 'type' => 'string', 'default' => '' ),
				'hideSidebar' => array( 'type' => 'boolean', 'default' => false ),
				'align'       => array( 'type' => 'string' ),
			),
		)
	);
}
add_action( 'init', 'enrollclass_init' );

/* ---------- Settings → EnrollClass ---------- */

function enrollclass_admin_init() {
	register_setting(
		'enrollclass',
		ENROLLCLASS_OPTION,
		array(
			'type'              => 'array',
			'sanitize_callback' => 'enrollclass_sanitize_settings',
			'default'           => array(),
		)
	);
}
add_action( 'admin_init', 'enrollclass_admin_init' );

function enrollclass_admin_menu() {
	add_options_page( 'EnrollClass', 'EnrollClass', 'manage_options', 'enrollclass', 'enrollclass_settings_page' );
}
add_action( 'admin_menu', 'enrollclass_admin_menu' );

function enrollclass_action_links( $links ) {
	array_unshift( $links, sprintf( '<a href="%s">%s</a>', esc_url( admin_url( 'options-general.php?page=enrollclass' ) ), esc_html__( 'Settings', 'enrollclass' ) ) );
	return $links;
}
add_filter( 'plugin_action_links_' . plugin_basename( __FILE__ ), 'enrollclass_action_links' );

function enrollclass_settings_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$s    = enrollclass_settings();
	$name = ENROLLCLASS_OPTION;
	?>
	<div class="wrap">
		<h1>EnrollClass</h1>
		<p><?php esc_html_e( 'Show your class schedule, calendar and registration on this site. Visitors register and pay without leaving your page.', 'enrollclass' ); ?></p>
		<form method="post" action="options.php">
			<?php settings_fields( 'enrollclass' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="enrollclass-org"><?php esc_html_e( 'Organization ID', 'enrollclass' ); ?></label></th>
					<td>
						<input name="<?php echo esc_attr( $name ); ?>[org]" id="enrollclass-org" type="text" class="regular-text code" value="<?php echo esc_attr( $s['org'] ); ?>" placeholder="org_…" required />
						<p class="description"><?php esc_html_e( 'In your EnrollClass dashboard, open Courses. It is the value after data-gate-org= in the code under “All classes on your website”.', 'enrollclass' ); ?></p>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="enrollclass-lang"><?php esc_html_e( 'Language', 'enrollclass' ); ?></label></th>
					<td>
						<select name="<?php echo esc_attr( $name ); ?>[lang]" id="enrollclass-lang">
							<option value="" <?php selected( $s['lang'], '' ); ?>><?php esc_html_e( 'Same as this site', 'enrollclass' ); ?></option>
							<option value="en" <?php selected( $s['lang'], 'en' ); ?>>English</option>
							<option value="fr" <?php selected( $s['lang'], 'fr' ); ?>>Français</option>
							<option value="es" <?php selected( $s['lang'], 'es' ); ?>>Español</option>
						</select>
						<p class="description"><?php esc_html_e( 'English, French and Spanish are available; any other site language shows English. Course and ticket names stay as you wrote them.', 'enrollclass' ); ?></p>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="enrollclass-ink"><?php esc_html_e( 'Button colour', 'enrollclass' ); ?></label></th>
					<td>
						<input name="<?php echo esc_attr( $name ); ?>[ink]" id="enrollclass-ink" type="text" class="small-text code" style="width:7em" value="<?php echo esc_attr( $s['ink'] ); ?>" placeholder="#0b1320" />
						<p class="description"><?php esc_html_e( 'Buttons and dark text. Leave empty for the default.', 'enrollclass' ); ?></p>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="enrollclass-accent"><?php esc_html_e( 'Highlight colour', 'enrollclass' ); ?></label></th>
					<td>
						<input name="<?php echo esc_attr( $name ); ?>[accent]" id="enrollclass-accent" type="text" class="small-text code" style="width:7em" value="<?php echo esc_attr( $s['accent'] ); ?>" placeholder="#16a34a" />
						<p class="description"><?php esc_html_e( 'Badges, the selected date and the calendar. Leave empty for the default.', 'enrollclass' ); ?></p>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="enrollclass-api"><?php esc_html_e( 'Service address', 'enrollclass' ); ?></label></th>
					<td>
						<input name="<?php echo esc_attr( $name ); ?>[api]" id="enrollclass-api" type="url" class="regular-text code" value="<?php echo esc_attr( $s['api'] ); ?>" />
						<p class="description"><?php esc_html_e( 'Leave as it is unless EnrollClass support asks you to change it.', 'enrollclass' ); ?></p>
					</td>
				</tr>
			</table>
			<?php submit_button(); ?>
		</form>

		<h2><?php esc_html_e( 'Add it to a page', 'enrollclass' ); ?></h2>
		<p><?php esc_html_e( 'In the block editor, add the “EnrollClass schedule” block. Or paste a shortcode into any page, post or widget:', 'enrollclass' ); ?></p>
		<table class="widefat striped" style="max-width:900px">
			<tbody>
				<tr><td><code>[enrollclass]</code></td><td><?php esc_html_e( 'Every class you run, as a list and calendar with registration.', 'enrollclass' ); ?></td></tr>
				<tr><td><code>[enrollclass course="leading-safe"]</code></td><td><?php esc_html_e( 'The dates of one course. The course address is the last part of its EnrollClass page.', 'enrollclass' ); ?></td></tr>
				<tr><td><code>[enrollclass title="Upcoming classes" sidebar="off" lang="fr"]</code></td><td><?php esc_html_e( 'Rename the heading, hide the next-date card, or set the language for one page.', 'enrollclass' ); ?></td></tr>
				<tr><td><code>[enrollclass_register course="leading-safe"]</code></td><td><?php esc_html_e( 'Only the registration form of one course (dates, tickets and checkout), for a course page that already describes the class.', 'enrollclass' ); ?></td></tr>
			</tbody>
		</table>
		<p class="description" style="margin-top:12px"><?php esc_html_e( 'The schedule is loaded live from EnrollClass on each visit, so page caching plugins are fine and new dates appear without any change here.', 'enrollclass' ); ?></p>
	</div>
	<?php
}
