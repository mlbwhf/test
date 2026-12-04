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
 * COMING SOON (owner, 3 Dec 2026): the menu lists all five certifications,
 * Coach and Master included, and marks every one "Coming soon" -- on the
 * category tab, in its heading and on each card, in place of a date. Coach
 * and Master have no page yet, so they link to the ladder on the
 * certifications page. A coming-soon class cannot be shortlisted, so its
 * "+" button is hidden. To take the label off again, return '' from the
 * aa_sf_mm_innov_soon filter (or empty the function's string).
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
		'innovation-coach'       => array( 'Innovation Coach',       '',       $b . '#ladder' ),
		'innovation-master'      => array( 'Innovation Master',      '',       $b . '#ladder' ),
	) );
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
	$ids  = array();
	foreach ( aa_sf_mm_innov_courses() as $slug => $c ) {
		/* The card prints the duration as text and, with no date, "Dates on
		   request" after it. The label rides in the duration so it is real
		   text (read aloud, found by the menu's search list); the CSS below
		   only hides "Dates on request". */
		$dur = $soon !== '' ? ( $c[1] !== '' ? $c[1] . ' · ' . $soon : $soon ) : $c[1];
		$d['courses'][ $slug ] = array(
			'id' => $slug, 'name' => $c[0], 'code' => '', 'duration' => $dur,
			'next' => $soon, 'iso' => '', 'url' => home_url( $c[2] ), 'flow' => false,
		);
		$ids[] = $slug;
	}
	$cat = array(
		'id' => 'innov', 'name' => 'Innovation Framework',
		'eyebrow' => $soon !== '' ? $soon . ' · Layer 02' : 'New · Layer 02',
		'blurb'   => $soon !== '' ? $soon : 'Creator, Facilitator, Leader',
		'desc' => 'Certifications for the people who run innovation on cadence, built on the Two Chasms Framework.',
		'color' => '#E9C46A', 'courses' => $ids,
	);
	if ( $soon === '' ) { $cat['isNew'] = true; }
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
	$c = '.aa-mm__card[data-id^="innovation-"]';
	echo '<style id="aa-sf-menu-innov">' . $c . ' .aa-mm__meta>span:nth-last-child(-n+2),' . $c . ' .aa-mm__add{display:none}</style>' . "\n"; // phpcs:ignore WordPress.Security.EscapeOutput -- fixed string
}, 41 );

add_filter( 'aa_sf_mm_landing_urls', function ( $u ) {
	$u['innov'] = '/training/innovation-framework/';
	return $u;
} );

endif;
