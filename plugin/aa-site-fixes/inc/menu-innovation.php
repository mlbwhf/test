<?php
/**
 * AA — Training menu: Innovation Framework category
 *
 * Adds the Innovation Framework certifications (layer 02 of the operating
 * model) to the Training mega menu, as their own category after AI-Native:
 * Innovation Creator, Innovation Facilitator, Innovation Leader. The category
 * title and "See all" link go to /training/innovation-framework/.
 *
 * The cards are built here rather than from the register. Added through the
 * menu's aa_mm_data filter, after its hourly cache, so it shows as soon as the
 * plugin is active. English pages only: the course pages are English for now.
 *
 * COMING SOON (owner, 4 Dec 2026): the menu lists all five certifications.
 * Creator, Facilitator and Leader are on sale, so their cards show the next
 * class date from the register. Coach and Master are not open yet: their
 * cards say "Coming soon" in place of a date, link to the ladder on the
 * certifications page (they have no page of their own), and cannot be
 * shortlisted, so the "+" button is hidden. To take the label off, return ''
 * from the aa_sf_mm_innov_soon filter.
 *
 * BECOME A PARTNER: the category's heading carries a second link, beside
 * "See all Innovation Framework classes", to the page for organisations and
 * trainers who want to deliver these certifications themselves.
 *
 * The mobile menu is the WordPress Main Nav, edited separately.
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }
if ( ! function_exists( 'aa_sf_mm_innov_courses' ) ) :

function aa_sf_mm_innov_courses() {
	$b = '/training/innovation-framework/';
	return apply_filters( 'aa_sf_mm_innov_courses', array(
		'innovation-creator'     => array( 'Innovation Creator',     '2 days', $b . 'innovation-creator/' ),
		'innovation-facilitator' => array( 'Innovation Facilitator', '3 days', $b . 'innovation-facilitator/' ),
		'innovation-leader'      => array( 'Innovation Leader',      '1 day',  $b . 'innovation-leader/' ),
		/* A fourth element marks a certification that is not open yet. */
		'innovation-coach'       => array( 'Innovation Coach',       '',       $b . '#ladder', true ),
		'innovation-master'      => array( 'Innovation Master',      '',       $b . '#ladder', true ),
	) );
}

/** Where "Become a partner" goes. */
function aa_sf_mm_innov_partner_url() {
	return (string) apply_filters( 'aa_sf_mm_innov_partner_url', '/training/innovation-framework/partner/' );
}

/**
 * Next class date for the certifications that are on sale: slug => [ label, Y-m-d ].
 * Asked of the menu's own resolver, and kept for an hour like the menu's data,
 * because finding a next date means generating that course's schedule.
 */
function aa_sf_mm_innov_live() {
	if ( ! function_exists( 'aa_mm_course' ) ) { return array(); }
	$key = 'aa_sf_mm_innov_live';
	$out = get_transient( $key );
	if ( is_array( $out ) ) { return $out; }
	$out = array();
	foreach ( aa_sf_mm_innov_courses() as $slug => $c ) {
		if ( ! empty( $c[3] ) ) { continue; }
		$k = aa_mm_course( $slug );
		if ( is_array( $k ) && ! empty( $k['iso'] ) ) { $out[ $slug ] = array( (string) $k['next'], (string) $k['iso'] ); }
	}
	set_transient( $key, $out, HOUR_IN_SECONDS );
	return $out;
}

/** The label shown in place of a date. Empty turns the coming-soon treatment off. */
function aa_sf_mm_innov_soon() {
	return (string) apply_filters( 'aa_sf_mm_innov_soon', 'Coming soon' );
}

add_filter( 'aa_mm_data', function ( $d ) {
	if ( ! is_array( $d ) || empty( $d['categories'] ) ) { return $d; }
	if ( function_exists( 'aa_mm_lang' ) && aa_mm_lang() !== 'en' ) { return $d; }
	foreach ( $d['categories'] as $c ) { if ( isset( $c['id'] ) && $c['id'] === 'innov' ) { return $d; } }

	$soon = aa_sf_mm_innov_soon();
	$live = aa_sf_mm_innov_live();
	$ids  = array();
	foreach ( aa_sf_mm_innov_courses() as $slug => $c ) {
		/* The card prints the duration as text and, with no date, "Dates on
		   request" after it. On a coming-soon card the label rides in the
		   duration so it is real text (read aloud, found by the menu's
		   search); the CSS below only hides "Dates on request". */
		$wait = $soon !== '' && ! empty( $c[3] );
		$d['courses'][ $slug ] = array(
			'id' => $slug, 'name' => $c[0], 'code' => '',
			'duration' => $wait ? ( $c[1] !== '' ? $c[1] . ' · ' . $soon : $soon ) : $c[1],
			'next'     => $wait ? $soon : ( isset( $live[ $slug ] ) ? $live[ $slug ][0] : '' ),
			'iso'      => $wait ? '' : ( isset( $live[ $slug ] ) ? $live[ $slug ][1] : '' ),
			'url' => home_url( $c[2] ), 'flow' => false,
		);
		$ids[] = $slug;
	}
	$cat = array(
		'id' => 'innov', 'name' => 'Innovation Framework', 'eyebrow' => 'New · Layer 02', 'blurb' => 'Creator, Facilitator, Leader',
		'desc' => 'Certifications for the people who run innovation on cadence, built on the Two Chasms Framework.',
		'color' => '#E9C46A', 'isNew' => true, 'courses' => $ids,
	);
	/* After AI-Native, so the two newest tracks sit together. */
	$out = array(); $done = false;
	foreach ( $d['categories'] as $c ) {
		$out[] = $c;
		if ( ! $done && isset( $c['id'] ) && $c['id'] === 'ai' ) { $out[] = $cat; $done = true; }
	}
	if ( ! $done ) { $out[] = $cat; }
	$d['categories'] = $out;
	return $d;
}, 25 ); // after menu-new.php (20), which strips isNew from every category

add_action( 'wp_head', function () {
	if ( is_admin() || aa_sf_mm_innov_soon() === '' ) { return; }
	if ( function_exists( 'aa_mm_lang' ) && aa_mm_lang() !== 'en' ) { return; }
	$sel = array();
	foreach ( aa_sf_mm_innov_courses() as $slug => $c ) {
		if ( empty( $c[3] ) ) { continue; }
		$card  = '.aa-mm__card[data-id="' . esc_attr( $slug ) . '"]';
		$sel[] = $card . ' .aa-mm__meta>span:nth-last-child(-n+2)';
		$sel[] = $card . ' .aa-mm__add';
	}
	if ( ! $sel ) { return; }
	echo '<style id="aa-sf-menu-innov">' . implode( ',', $sel ) . '{display:none}</style>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput -- built from escaped slugs
}, 41 );

/* "Become a partner", beside the category's "See all" link (menu-landing.php). */
add_filter( 'aa_sf_mm_band_extra', function ( $html, $cat ) {
	if ( $cat !== 'innov' ) { return $html; }
	return $html . ' <a class="aa-mm__all" style="margin-inline-start:18px" href="' . esc_url( home_url( aa_sf_mm_innov_partner_url() ) ) . '">Become a partner <span aria-hidden="true">&#10230;</span></a>';
}, 10, 2 );

add_filter( 'aa_sf_mm_landing_urls', function ( $u ) {
	$u['innov'] = '/training/innovation-framework/';
	return $u;
} );

endif;
