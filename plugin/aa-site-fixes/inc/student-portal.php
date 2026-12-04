<?php
/**
 * AA — Student dashboard   [aa_my_classes]  on /my-classes/
 *
 * Everyone registered for a class gets one place to find what belongs to it:
 * the class and its dates, one assessment matched to the course, their
 * Trainyard student link, and the set of links the trainer has attached.
 *
 * WHO IS A STUDENT. Anyone with a row in wp-admin → Registrations. The website
 * checkout writes those rows itself. People who registered on Eventbrite or
 * Corsizio are added on Students → Add students (one class, a pasted list
 * of names and emails), so they get the same access.
 *
 * SIGNING IN. No account and no password. The student types their email; if a
 * registration exists under it, the site emails a link. Opening it sets a
 * signed cookie for 30 days. The answer on screen is the same whether or not
 * the email is registered, so the form cannot be used to test who is a
 * customer.
 *
 * THE PAGE IS CACHEABLE, THE DATA IS NOT. /my-classes/ prints an empty shell;
 * the classes arrive from POST /wp-json/aa/v1/student/* with no-store headers,
 * so a page cache can never hand one student's classes to another.
 *
 * FOR THE TRAINER (wp-admin → Students, near the top of the menu):
 *  - All students: everyone registered, upcoming classes first; send the
 *    dashboard link to one student or to a ticked set.
 *  - Add students: put outside registrations on an upcoming class.
 *  - Student links: links shown to every student, per course, or per class;
 *    and the Trainyard class board each course or class uses.
 *  - On a registration: move the student to another class, set their
 *    Trainyard link and extra links, and send them their dashboard link.
 *
 * TRAINYARD. When AA_TRAINYARD_API and AA_TRAINYARD_KEY are defined in
 * wp-config.php and a board id is set for the course or class, a new
 * registration is added to that class board and the personal link Trainyard
 * returns is stored on the registration. Without them nothing is sent; the
 * link field on the registration can still be filled by hand.
 */

if ( ! defined( 'ABSPATH' ) ) { exit; }
if ( ! function_exists( 'aa_sp_page_url' ) ) :

/* ------------------------------------------------------------------ basics */

function aa_sp_page_slug() { return (string) apply_filters( 'aa_sp_page_slug', 'my-classes' ); }
function aa_sp_page_url()  { return home_url( '/' . aa_sp_page_slug() . '/' ); }
function aa_sp_cap()       { return (string) apply_filters( 'aa_sp_cap', 'edit_others_posts' ); }

function aa_sp_email( $e ) {
	$e = strtolower( trim( (string) $e ) );
	return is_email( $e ) ? $e : '';
}

/** Registrations under an email, newest first. */
function aa_sp_registrations( $email ) {
	$email = aa_sp_email( $email );
	if ( $email === '' ) { return array(); }
	return get_posts( array(
		'post_type' => 'aa_registration', 'post_status' => 'any', 'posts_per_page' => 50,
		'no_found_rows' => true, 'orderby' => 'date', 'order' => 'DESC',
		'meta_key' => 'email', 'meta_value' => $email,
	) );
}

/**
 * A class id back to its course and dates.
 * [ slug, name, start, end, hours, url ] -- as much as is known. A class that
 * has already run is no longer in the generated schedule, so it falls back to
 * the course's name and the start date its id carries.
 */
function aa_sp_class( $cohort_id, $course_slug = '' ) {
	static $memo = array();
	$key = $cohort_id . '|' . $course_slug;
	if ( isset( $memo[ $key ] ) ) { return $memo[ $key ]; }
	$out = array( 'slug' => (string) $course_slug, 'name' => '', 'start' => '', 'end' => '', 'last' => '', 'hours' => '', 'url' => '' );
	$hit = null;
	if ( preg_match( '/^([a-z0-9-]+)-(\d{4}-\d{2}-\d{2})$/', (string) $cohort_id, $m ) ) {
		$out['start'] = $m[2];
		if ( $out['slug'] === '' ) { $out['slug'] = $m[1]; }
		if ( function_exists( 'aa_reg_find_by_date' ) ) {
			$hit = aa_reg_find_by_date( $out['slug'], $m[2] );
			if ( $hit && $hit['cohort']['id'] !== $cohort_id ) { $hit = null; }
		}
	}
	/* aa_reg_find() walks every course's schedule. A class that started before
	   today is not in any schedule, so it is not asked about one. */
	$today = ( new DateTime( 'now', new DateTimeZone( 'America/New_York' ) ) )->format( 'Y-m-d' );
	if ( ! $hit && $cohort_id !== '' && ( $out['start'] === '' || $out['start'] >= $today ) && function_exists( 'aa_reg_find' ) ) { $hit = aa_reg_find( $cohort_id ); }
	if ( $hit ) {
		$out['slug']  = (string) $hit['slug'];
		$out['name']  = wp_strip_all_tags( (string) $hit['course']['name'] );
		$out['url']   = isset( $hit['course']['url'] ) ? (string) $hit['course']['url'] : '';
		$out['start'] = (string) $hit['cohort']['start'];
		$out['end']   = (string) $hit['cohort']['end'];
		$out['hours'] = empty( $hit['cohort']['place'] ) && ! empty( $hit['cohort']['hours'] ) ? (string) $hit['cohort']['hours'] : '';
	} elseif ( $out['slug'] !== '' && function_exists( 'aa_reg_course' ) ) {
		$c = aa_reg_course( $out['slug'] );
		if ( is_array( $c ) ) {
			$out['name'] = wp_strip_all_tags( (string) $c['name'] );
			$out['url']  = isset( $c['url'] ) ? (string) $c['url'] : '';
			/* The last day is not known for a class outside the schedule; the
			   course's length gives a close enough one to tell "in progress"
			   from "completed". It is not printed. */
			if ( $out['start'] !== '' && ! empty( $c['days'] ) ) {
				$out['last'] = gmdate( 'Y-m-d', strtotime( $out['start'] . ' +' . max( 0, (int) $c['days'] - 1 ) . ' days' ) );
			}
		}
	}
	if ( $out['last'] === '' ) { $out['last'] = $out['end'] !== '' ? $out['end'] : $out['start']; }
	if ( $out['name'] === '' ) { $out['name'] = $cohort_id !== '' ? $cohort_id : 'Your class'; }
	$memo[ $key ] = $out;
	return $out;
}

/** "Dec 15–17, 2026", or the start date alone when the end is not known. */
function aa_sp_when( $k ) {
	if ( $k['start'] === '' ) { return ''; }
	if ( $k['end'] !== '' && function_exists( 'aa_reg_range' ) ) { return aa_reg_range( $k['start'], $k['end'] ); }
	return date_i18n( 'M j, Y', strtotime( $k['start'] ) );
}

/** The one assessment that goes with a course: [ label, url ]. */
function aa_sp_assessment( $k ) {
	$url = (string) $k['url'];
	if ( strpos( $url, '/ai-native/' ) !== false || strpos( $k['slug'], 'ai-native' ) !== false ) {
		$a = array( 'AI Assessment', '/assessments/ai-assessment/' );
	} elseif ( strpos( $url, '/innovation-framework/' ) !== false || strpos( $k['slug'], 'innovation-' ) === 0 ) {
		$a = array( 'Innovation Framework Assessment', '/assessments/innovation-framework/' );
	} else {
		$a = array( 'Agile Assessment', '/assessments/agile-assessment/' );
	}
	$a = (array) apply_filters( 'aa_sp_assessment', $a, $k );
	return array( (string) $a[0], home_url( (string) $a[1] ) );
}

/** "Label | https://…" lines into [ [label, url], … ]. Anything that is not an http(s) link is dropped. */
function aa_sp_parse_links( $text ) {
	$out = array();
	foreach ( preg_split( '/\r\n|\r|\n/', (string) $text ) as $line ) {
		$line = trim( $line );
		if ( $line === '' ) { continue; }
		$parts = array_map( 'trim', explode( '|', $line, 2 ) );
		$url   = count( $parts ) === 2 ? $parts[1] : $parts[0];
		$label = count( $parts ) === 2 ? $parts[0] : '';
		$url   = esc_url_raw( $url, array( 'http', 'https' ) );
		if ( $url === '' ) { continue; }
		if ( $label === '' ) { $label = preg_replace( '~^https?://(www\.)?~', '', untrailingslashit( $url ) ); }
		$out[] = array( sanitize_text_field( $label ), $url );
	}
	return $out;
}

function aa_sp_settings() {
	$s = get_option( 'aa_sp_settings', array() );
	return is_array( $s ) ? $s : array();
}

/** Links for one registration: every student, then the course, then the class, then this student. */
function aa_sp_links_for( $post_id, $k, $cohort_id ) {
	$s    = aa_sp_settings();
	$text = '';
	foreach ( array( 'links:all', 'links:course:' . $k['slug'], 'links:cohort:' . $cohort_id ) as $key ) {
		if ( ! empty( $s[ $key ] ) ) { $text .= "\n" . $s[ $key ]; }
	}
	$text .= "\n" . (string) get_post_meta( $post_id, 'sp_links', true );
	$seen = array(); $out = array();
	foreach ( aa_sp_parse_links( $text ) as $l ) {
		if ( isset( $seen[ $l[1] ] ) ) { continue; }
		$seen[ $l[1] ] = true;
		$out[] = $l;
	}
	return $out;
}

/** What the dashboard shows for an email. Nothing here is more than the student already knows. */
function aa_sp_dashboard( $email ) {
	$today = ( new DateTime( 'now', new DateTimeZone( 'America/New_York' ) ) )->format( 'Y-m-d' );
	$rows  = array();
	foreach ( aa_sp_registrations( $email ) as $p ) {
		$cohort = (string) get_post_meta( $p->ID, 'cohort', true );
		$k      = aa_sp_class( $cohort, (string) get_post_meta( $p->ID, 'course', true ) );
		$last   = $k['last'];
		$state  = $k['start'] === '' ? 'upcoming' : ( $last < $today ? 'done' : ( $k['start'] <= $today ? 'now' : 'upcoming' ) );
		$a      = aa_sp_assessment( $k );
		$ty     = esc_url_raw( (string) get_post_meta( $p->ID, 'trainyard_link', true ), array( 'http', 'https' ) );
		$rows[] = array(
			'name'       => $k['name'],
			'when'       => aa_sp_when( $k ),
			'hours'      => $k['hours'],
			'start'      => $k['start'],
			'state'      => $state,
			'pending'    => (int) get_post_meta( $p->ID, 'needs_cohort', true ) === 1,
			'course_url' => $k['url'] !== '' ? home_url( $k['url'] ) : '',
			'assessment' => array( 'label' => $a[0], 'url' => $a[1] ),
			'trainyard'  => $ty,
			'links'      => array_map( function ( $l ) { return array( 'label' => $l[0], 'url' => $l[1] ); }, aa_sp_links_for( $p->ID, $k, $cohort ) ),
		);
	}
	/* Classes still to come first, soonest at the top; finished ones after, newest first. */
	usort( $rows, function ( $a, $b ) {
		$ad = $a['state'] === 'done'; $bd = $b['state'] === 'done';
		if ( $ad !== $bd ) { return $ad ? 1 : -1; }
		return $ad ? strcmp( $b['start'], $a['start'] ) : strcmp( $a['start'], $b['start'] );
	} );
	return array( 'email' => $email, 'classes' => $rows );
}

/* ----------------------------------------------------------------- sign-in */

/** A one-use sign-in link for an email. */
function aa_sp_issue_link( $email, $ttl ) {
	$token = wp_generate_password( 40, false, false );
	set_transient( 'aa_sp_k_' . hash( 'sha256', $token ), aa_sp_email( $email ), (int) $ttl );
	return add_query_arg( 'k', $token, aa_sp_page_url() );
}

function aa_sp_sign( $email, $exp ) {
	return hash_hmac( 'sha256', $email . '|' . (int) $exp, wp_salt( 'auth' ) . '|aa_sp' );
}

function aa_sp_cookie_set( $email ) {
	$exp   = time() + 30 * DAY_IN_SECONDS;
	$value = rtrim( strtr( base64_encode( $email ), '+/', '-_' ), '=' ) . '.' . $exp . '.' . aa_sp_sign( $email, $exp );
	if ( headers_sent() ) { return; }
	setcookie( 'aa_sp', $value, array( 'expires' => $exp, 'path' => '/', 'secure' => is_ssl(), 'httponly' => true, 'samesite' => 'Lax' ) );
}

function aa_sp_cookie_clear() {
	if ( headers_sent() ) { return; }
	setcookie( 'aa_sp', '', array( 'expires' => time() - DAY_IN_SECONDS, 'path' => '/', 'secure' => is_ssl(), 'httponly' => true, 'samesite' => 'Lax' ) );
}

/** The signed-in email, or ''. */
function aa_sp_current() {
	if ( empty( $_COOKIE['aa_sp'] ) ) { return ''; }
	$parts = explode( '.', (string) wp_unslash( $_COOKIE['aa_sp'] ) );
	if ( count( $parts ) !== 3 ) { return ''; }
	$b64   = strtr( $parts[0], '-_', '+/' );
	$email = aa_sp_email( base64_decode( $b64 . str_repeat( '=', ( 4 - strlen( $b64 ) % 4 ) % 4 ), true ) );
	$exp   = (int) $parts[1];
	if ( $email === '' || $exp < time() ) { return ''; }
	return hash_equals( aa_sp_sign( $email, $exp ), (string) $parts[2] ) ? $email : '';
}

function aa_sp_mail( $to, $subject, $paragraphs, $button = array() ) {
	$html = '<div style="font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#0E3A44;font-size:15px;line-height:1.6;max-width:560px">';
	foreach ( $paragraphs as $p ) { $html .= '<p>' . esc_html( $p ) . '</p>'; }
	if ( $button ) {
		$html .= '<p style="margin:22px 0"><a href="' . esc_url( $button[1] ) . '" style="display:inline-block;background:#0B2E35;color:#fff;text-decoration:none;font-weight:600;padding:13px 22px;border-radius:2px">' . esc_html( $button[0] ) . '</a></p>'
		       . '<p style="font-size:13px;color:#5E7378">If the button does not work, copy this link into your browser:<br>' . esc_html( $button[1] ) . '</p>';
	}
	$html .= '<p style="margin:22px 0 0">John Scott<br>Agile Agilist<br>info@agile-agilist.com</p></div>';
	return (bool) wp_mail( $to, $subject, $html, array( 'Content-Type: text/html; charset=UTF-8', 'Reply-To: info@agile-agilist.com' ) );
}

/** The email a student asks for from the sign-in form: good for one hour. */
function aa_sp_send_signin( $email ) {
	return aa_sp_mail( $email, 'Your sign-in link for My classes', array(
		'Hello,',
		'Here is your sign-in link for your class dashboard at Agile Agilist. It works once and for the next 60 minutes.',
	), array( 'Open my classes', aa_sp_issue_link( $email, HOUR_IN_SECONDS ) ) );
}

/** The email the trainer sends: the dashboard exists, here is the way in. Good for 7 days. */
function aa_sp_send_access( $post_id ) {
	$email = aa_sp_email( get_post_meta( $post_id, 'email', true ) );
	if ( $email === '' ) { return false; }
	$k     = aa_sp_class( (string) get_post_meta( $post_id, 'cohort', true ), (string) get_post_meta( $post_id, 'course', true ) );
	$when  = aa_sp_when( $k );
	$name  = trim( (string) preg_replace( '/\s+—.*$/u', '', get_the_title( $post_id ) ) );
	$sent  = aa_sp_mail( $email, 'Your class dashboard: ' . $k['name'], array(
		$name !== '' ? 'Hi ' . $name . ',' : 'Hello,',
		'You are registered for ' . $k['name'] . ( $when !== '' ? ', ' . $when : '' ) . '.',
		'Your class dashboard has everything for this class in one place: the dates, a short assessment to take before the class, and the links you will need. Open it with the button below. No password is needed.',
		'This link works once and for the next 7 days. After that, go to ' . aa_sp_page_url() . ' and enter this email address to receive a new one.',
	), array( 'Open my class dashboard', aa_sp_issue_link( $email, 7 * DAY_IN_SECONDS ) ) );
	if ( $sent ) { update_post_meta( $post_id, 'sp_access_sent', current_time( 'mysql' ) ); }
	return $sent;
}

/* -------------------------------------------------------------------- REST */

function aa_sp_nocache() {
	nocache_headers();
	if ( ! headers_sent() ) { header( 'Cache-Control: no-store, private, max-age=0' ); }
	do_action( 'litespeed_control_set_nocache', 'aa student dashboard' );
	if ( ! defined( 'DONOTCACHEPAGE' ) ) { define( 'DONOTCACHEPAGE', true ); }
}

function aa_sp_rate( $what, $id, $max ) {
	$key = 'aa_sp_rl_' . md5( $what . '|' . $id . '|' . wp_salt() );
	$n   = (int) get_transient( $key );
	if ( $n >= $max ) { return false; }
	set_transient( $key, $n + 1, HOUR_IN_SECONDS );
	return true;
}

add_action( 'rest_api_init', function () {
	$open = array( 'methods' => 'POST', 'permission_callback' => '__return_true' );

	/* Ask for a sign-in link. Always answers the same way. */
	register_rest_route( 'aa/v1', '/student/link', $open + array( 'callback' => function ( WP_REST_Request $r ) {
		aa_sp_nocache();
		$email = aa_sp_email( $r->get_param( 'email' ) );
		$ip    = isset( $_SERVER['REMOTE_ADDR'] ) ? (string) $_SERVER['REMOTE_ADDR'] : '';
		if ( $email !== '' && aa_sp_rate( 'ip', $ip, 40 ) && aa_sp_rate( 'email', $email, 3 ) && aa_sp_registrations( $email ) ) {
			aa_sp_send_signin( $email );
		}
		return new WP_REST_Response( array( 'ok' => true ), 200 );
	} ) );

	/* Trade the emailed token for a session. POST only, so a mail scanner that
	   merely fetches the link does not use it up. */
	register_rest_route( 'aa/v1', '/student/session', $open + array( 'callback' => function ( WP_REST_Request $r ) {
		aa_sp_nocache();
		$token = preg_replace( '/[^A-Za-z0-9]/', '', (string) $r->get_param( 'k' ) );
		$key   = 'aa_sp_k_' . hash( 'sha256', $token );
		$email = $token !== '' ? aa_sp_email( get_transient( $key ) ) : '';
		if ( $email === '' ) { return new WP_REST_Response( array( 'ok' => false, 'reason' => 'expired' ), 401 ); }
		delete_transient( $key );
		aa_sp_cookie_set( $email );
		return new WP_REST_Response( array( 'ok' => true ) + aa_sp_dashboard( $email ), 200 );
	} ) );

	register_rest_route( 'aa/v1', '/student/me', $open + array( 'callback' => function () {
		aa_sp_nocache();
		$email = aa_sp_current();
		if ( $email === '' ) { return new WP_REST_Response( array( 'ok' => false ), 401 ); }
		return new WP_REST_Response( array( 'ok' => true ) + aa_sp_dashboard( $email ), 200 );
	} ) );

	register_rest_route( 'aa/v1', '/student/signout', $open + array( 'callback' => function () {
		aa_sp_nocache();
		aa_sp_cookie_clear();
		return new WP_REST_Response( array( 'ok' => true ), 200 );
	} ) );
} );

/* --------------------------------------------------------------- the page */

add_shortcode( 'aa_my_classes', function () {
	$api = esc_url_raw( rest_url( 'aa/v1/student/' ) );
	ob_start(); ?>
<div class="aa-sp" id="aa-sp" data-api="<?php echo esc_attr( $api ); ?>">
	<p class="aa-sp__eye">My classes</p>
	<h1 class="aa-sp__h">Your class dashboard</h1>
	<div class="aa-sp__body" data-sp-body aria-live="polite"><p class="aa-sp__muted">Loading…</p></div>
	<noscript><p>This page needs JavaScript. You can also write to <a href="mailto:info@agile-agilist.com">info@agile-agilist.com</a> and we will send you your class details.</p></noscript>
</div>
<style id="aa-sp-css">
.aa-sp{--ink:#0B2E35;--teal:#0E8074;--line:#DCEAEA;--mute:#5E7378;max-width:860px;margin:0 auto;padding:28px 16px 64px;color:var(--ink);font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Helvetica,Arial,sans-serif;line-height:1.55}
.aa-sp *{box-sizing:border-box}
.aa-sp__eye{font:600 12px/1.2 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--teal);margin:0}
.aa-sp__h{font-family:'Newsreader',Georgia,'Times New Roman',serif;font-weight:400;font-size:clamp(30px,5vw,44px);line-height:1.08;letter-spacing:-.02em;margin:8px 0 22px;color:var(--ink)}
.aa-sp__muted{color:var(--mute)}
.aa-sp__card{background:#fff;border:1px solid var(--line);border-top:4px solid var(--teal);padding:22px;margin:0 0 18px}
.aa-sp__card.is-done{border-top-color:#B9DCDC}
.aa-sp__tag{display:inline-block;padding:2px 9px;border-radius:999px;background:#E6F3F1;color:var(--teal);font-size:11px;font-weight:700;letter-spacing:.04em;text-transform:uppercase}
.aa-sp__card.is-done .aa-sp__tag{background:#F0F4F4;color:var(--mute)}
.aa-sp__card h2{font-family:'Newsreader',Georgia,serif;font-weight:400;font-size:26px;line-height:1.15;margin:10px 0 4px;color:var(--ink)}
.aa-sp__when{margin:0;font-weight:600}
.aa-sp__sub{font:600 11px/1.2 ui-monospace,Menlo,monospace;letter-spacing:.08em;text-transform:uppercase;color:var(--mute);margin:18px 0 8px}
.aa-sp__links{list-style:none;margin:0;padding:0;display:grid;gap:8px}
.aa-sp__links a,.aa-sp__btn{display:flex;align-items:center;justify-content:space-between;gap:12px;min-height:48px;padding:12px 16px;border:1px solid var(--line);background:#F8FCFC;color:var(--ink);font-weight:600;text-decoration:none;border-radius:2px;font-size:15px}
.aa-sp__links a:hover{border-color:var(--teal);color:var(--teal)}
.aa-sp__links a.is-main{background:var(--ink);border-color:var(--ink);color:#fff}
.aa-sp__links a.is-main:hover{background:var(--teal);border-color:var(--teal);color:#fff}
.aa-sp__form{display:grid;gap:10px;max-width:440px}
.aa-sp__form label{font-weight:600;font-size:14px}
.aa-sp__form input{width:100%;min-height:48px;padding:10px 12px;border:1px solid #9FB8BC;border-radius:2px;font-size:16px}
.aa-sp__btn{justify-content:center;background:var(--ink);border-color:var(--ink);color:#fff;cursor:pointer;width:100%}
.aa-sp__btn:hover{background:var(--teal);border-color:var(--teal)}
.aa-sp__btn[disabled]{opacity:.6;cursor:default}
.aa-sp__foot{margin-top:26px;font-size:14px;color:var(--mute)}
.aa-sp__foot button{background:none;border:0;padding:0;color:var(--teal);font:inherit;font-weight:600;cursor:pointer;text-decoration:underline}
.aa-sp__note{background:#FFF7EA;border:1px solid #F2D7A6;padding:12px 14px;font-size:14px;margin:12px 0 0}
</style>
<script id="aa-sp-js">(function(){var root=document.getElementById('aa-sp');if(!root)return;var api=root.getAttribute('data-api'),body=root.querySelector('[data-sp-body]');
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e;}
function post(p,d){return fetch(api+p,{method:'POST',credentials:'same-origin',cache:'no-store',headers:{'Content-Type':'application/json'},body:JSON.stringify(d||{})}).then(function(r){return r.json().then(function(j){j.status=r.status;return j;},function(){return{ok:false,status:r.status};});});}
function clear(){while(body.firstChild)body.removeChild(body.firstChild);}
function link(l,u,main){var li=el('li'),a=el('a',main?'is-main':'');a.href=u;a.rel='noopener';if(u.indexOf(location.origin)!==0){a.target='_blank';}a.appendChild(el('span','',l));a.appendChild(el('span','','⟶'));li.appendChild(a);return li;}
function signin(msg){clear();if(msg)body.appendChild(el('p','aa-sp__note',msg));
 body.appendChild(el('p','','Enter the email address you registered with. We will email you a link that opens your classes. No password is needed.'));
 var f=el('form','aa-sp__form'),lb=el('label','','Email address'),i=el('input'),b=el('button','aa-sp__btn','Email me my link');
 i.type='email';i.name='email';i.autocomplete='email';i.inputMode='email';i.required=true;i.id='aa-sp-email';lb.htmlFor='aa-sp-email';b.type='submit';
 f.appendChild(lb);f.appendChild(i);f.appendChild(b);body.appendChild(f);
 f.addEventListener('submit',function(e){e.preventDefault();var v=i.value.trim();if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)){i.focus();return;}b.disabled=true;b.textContent='Sending…';
  post('link',{email:v}).then(function(){clear();body.appendChild(el('h2','','Check your email'));body.appendChild(el('p','','If a registration exists under '+v+', a sign-in link is on its way. It works for 60 minutes.'));body.appendChild(el('p','aa-sp__muted','Nothing after a few minutes? Check the spam folder, make sure it is the address you registered with, or write to info@agile-agilist.com.'));},function(){b.disabled=false;b.textContent='Email me my link';});});}
function show(d){clear();var cs=d.classes||[];
 if(!cs.length){body.appendChild(el('p','','We could not find a class under '+d.email+'. If you registered with another address, sign out and try that one, or write to info@agile-agilist.com.'));}
 cs.forEach(function(c){var card=el('article','aa-sp__card'+(c.state==='done'?' is-done':''));
  card.appendChild(el('span','aa-sp__tag',c.state==='done'?'Completed':(c.state==='now'?'In progress':'Upcoming')));
  card.appendChild(el('h2','',c.name));
  if(c.when)card.appendChild(el('p','aa-sp__when',c.when+(c.hours?' · '+c.hours:'')));
  if(c.pending)card.appendChild(el('p','aa-sp__note','We are confirming the dates for this registration and will email you.'));
  var ul=el('ul','aa-sp__links');
  if(c.trainyard){card.appendChild(el('p','aa-sp__sub','Your class board'));var u1=el('ul','aa-sp__links');u1.appendChild(link('Open my class board on Trainyard',c.trainyard,true));card.appendChild(u1);}
  if(c.assessment&&c.assessment.url){card.appendChild(el('p','aa-sp__sub',c.state==='done'?'Assessment':'Before the class'));var u2=el('ul','aa-sp__links');u2.appendChild(link('Take the '+c.assessment.label,c.assessment.url,!c.trainyard&&c.state!=='done'));card.appendChild(u2);}
  (c.links||[]).forEach(function(l){ul.appendChild(link(l.label,l.url,false));});
  if(c.course_url)ul.appendChild(link('About this class',c.course_url,false));
  if(ul.children.length){card.appendChild(el('p','aa-sp__sub','Links'));card.appendChild(ul);}
  body.appendChild(card);});
 var foot=el('p','aa-sp__foot','Signed in as '+d.email+'. '),so=el('button','','Sign out');so.type='button';foot.appendChild(so);body.appendChild(foot);
 body.appendChild(el('p','aa-sp__foot','Need to change dates or have a question? Write to info@agile-agilist.com.'));
 so.addEventListener('click',function(){post('signout').then(function(){signin();});});}
var q=new URLSearchParams(location.search),k=q.get('k');
if(k){q.delete('k');history.replaceState(null,'',location.pathname+(q.toString()?'?'+q.toString():''));
 post('session',{k:k}).then(function(d){if(d.ok){show(d);}else{post('me').then(function(m){if(m.ok){show(m);}else{signin('That sign-in link has expired or was already used. Enter your email for a new one.');}});}},function(){signin();});}
else{post('me').then(function(d){d.ok?show(d):signin();},function(){signin();});}
})();</script>
	<?php
	return ob_get_clean();
} );

/* The dashboard is personal: keep it out of search results. */
add_filter( 'wp_robots', function ( $r ) {
	if ( is_page( aa_sp_page_slug() ) ) { $r['noindex'] = true; $r['nofollow'] = true; unset( $r['max-image-preview'] ); }
	return $r;
}, 99 );

/* The website's own confirmation email says where the dashboard is (English only: the dashboard is English). */
add_filter( 'aa_reg_confirmation', function ( $mail, $args = array() ) {
	if ( ! is_array( $mail ) || empty( $mail['body'] ) ) { return $mail; }
	if ( isset( $args['lang'] ) && $args['lang'] !== 'en' ) { return $mail; }
	$add = '<p style="margin:18px 0 4px;font-weight:600">Your class dashboard</p>'
	     . '<p style="margin:0">Your dates, a short assessment to take before the class and your class links are at '
	     . '<a href="' . esc_url( aa_sp_page_url() ) . '" style="color:#127E88">' . esc_html( aa_sp_page_url() ) . '</a>. '
	     . 'Enter this email address there and we will send you a sign-in link. No password is needed.</p>';
	$pos = strrpos( $mail['body'], '<p style="margin:22px 0 0">' );
	$mail['body'] = $pos !== false ? substr( $mail['body'], 0, $pos ) . $add . substr( $mail['body'], $pos ) : $mail['body'] . $add;
	return $mail;
}, 20, 2 );

/* --------------------------------------------------------------- Trainyard */

function aa_sp_ty_ready() {
	return defined( 'AA_TRAINYARD_API' ) && AA_TRAINYARD_API && defined( 'AA_TRAINYARD_KEY' ) && AA_TRAINYARD_KEY;
}

/** The Trainyard class board for a registration: the class's own, else the course's. */
function aa_sp_ty_board( $cohort_id, $slug ) {
	$s = aa_sp_settings();
	foreach ( array( 'board:cohort:' . $cohort_id, 'board:course:' . $slug ) as $key ) {
		if ( ! empty( $s[ $key ] ) ) { return preg_replace( '/[^A-Za-z0-9_-]/', '', (string) $s[ $key ] ); }
	}
	return '';
}

/**
 * Add the student to the class board and keep the personal link Trainyard returns.
 * Returns '' on success, or the reason nothing was stored.
 */
function aa_sp_ty_enroll( $post_id ) {
	if ( ! aa_sp_ty_ready() ) { return 'Trainyard is not connected (AA_TRAINYARD_API and AA_TRAINYARD_KEY in wp-config.php).'; }
	if ( get_post_meta( $post_id, 'trainyard_link', true ) ) { return ''; }
	$email  = aa_sp_email( get_post_meta( $post_id, 'email', true ) );
	$cohort = (string) get_post_meta( $post_id, 'cohort', true );
	$k      = aa_sp_class( $cohort, (string) get_post_meta( $post_id, 'course', true ) );
	$board  = aa_sp_ty_board( $cohort, $k['slug'] );
	if ( $email === '' ) { return 'This registration has no email address.'; }
	if ( $board === '' ) { return 'No Trainyard class board is set for this class or course (Students → Student links).'; }
	$name = trim( (string) preg_replace( '/\s+—.*$/u', '', get_the_title( $post_id ) ) );
	$base = untrailingslashit( (string) AA_TRAINYARD_API );
	$args = array(
		'timeout' => 12,
		'headers' => array( 'Authorization' => 'Bearer ' . AA_TRAINYARD_KEY, 'Content-Type' => 'application/json' ),
	);
	$res = wp_remote_post( $base . '/v1/boards/' . rawurlencode( $board ) . '/students',
		$args + array( 'body' => wp_json_encode( array( 'students' => array( array( 'name' => $name !== '' ? $name : $email, 'email' => $email ) ) ) ) ) );
	if ( is_wp_error( $res ) ) { return 'Trainyard could not be reached: ' . $res->get_error_message(); }
	$code = (int) wp_remote_retrieve_response_code( $res );
	$json = json_decode( (string) wp_remote_retrieve_body( $res ), true );
	$st   = isset( $json['students'][0] ) && is_array( $json['students'][0] ) ? $json['students'][0] : null;
	if ( $code >= 300 || ! $st ) { return 'Trainyard answered ' . $code . '.'; }
	/* Already on the board from an earlier run: Trainyard does not repeat the
	   link, so ask for a fresh one (which replaces the old). */
	if ( empty( $st['token'] ) && empty( $st['link'] ) && ! empty( $st['id'] ) ) {
		$res2 = wp_remote_post( $base . '/v1/boards/' . rawurlencode( $board ) . '/students/' . rawurlencode( (string) $st['id'] ) . '/link', $args + array( 'body' => '{}' ) );
		$j2   = is_wp_error( $res2 ) ? null : json_decode( (string) wp_remote_retrieve_body( $res2 ), true );
		if ( isset( $j2['student'] ) && is_array( $j2['student'] ) ) { $st = $j2['student'] + $st; }
	}
	$link = ! empty( $st['link'] ) ? (string) $st['link'] : '';
	if ( $link === '' && ! empty( $st['token'] ) && defined( 'AA_TRAINYARD_WEB' ) && AA_TRAINYARD_WEB ) {
		$link = untrailingslashit( (string) AA_TRAINYARD_WEB ) . '/join/' . rawurlencode( (string) $st['token'] );
	}
	$link = esc_url_raw( $link, array( 'https' ) );
	if ( $link === '' ) { return 'Trainyard added the student but returned no link. Define AA_TRAINYARD_WEB in wp-config.php, or paste the link by hand.'; }
	update_post_meta( $post_id, 'trainyard_link', $link );
	return '';
}

/* A new registration, from the website or from "Add students", is put on its class board a moment later, off the request. */
add_action( 'wp_insert_post', function ( $post_id, $post, $update ) {
	if ( $update || ! $post || $post->post_type !== 'aa_registration' || ! aa_sp_ty_ready() ) { return; }
	if ( ! wp_next_scheduled( 'aa_sp_ty_enroll_event', array( (int) $post_id ) ) ) {
		wp_schedule_single_event( time() + 20, 'aa_sp_ty_enroll_event', array( (int) $post_id ) );
	}
}, 20, 3 );
add_action( 'aa_sp_ty_enroll_event', function ( $post_id ) {
	$why = aa_sp_ty_enroll( (int) $post_id );
	if ( $why !== '' ) { update_post_meta( (int) $post_id, 'trainyard_note', $why ); } else { delete_post_meta( (int) $post_id, 'trainyard_note' ); }
} );

/* ------------------------------------------------------------------- admin */

/** Classes still to come, for the pickers: [ course name => [ class id => "Dec 15–17, 2026 · 9–5 ET" ] ]. */
function aa_sp_upcoming() {
	static $out = null;
	if ( $out !== null ) { return $out; }
	$out = array();
	if ( ! function_exists( 'aa_reg_courses' ) || ! function_exists( 'aa_reg_upcoming' ) ) { return $out; }
	$slugs = array_keys( aa_reg_courses() );
	if ( function_exists( 'aa_reg_all_course_slugs' ) ) { $slugs = array_unique( array_merge( $slugs, (array) aa_reg_all_course_slugs() ) ); }
	$limit = ( new DateTime( '+150 days', new DateTimeZone( 'America/New_York' ) ) )->format( 'Y-m-d' );
	foreach ( $slugs as $slug ) {
		$course = aa_reg_course( $slug );
		if ( ! is_array( $course ) || empty( $course['name'] ) ) { continue; }
		$name = wp_strip_all_tags( (string) $course['name'] );
		foreach ( (array) aa_reg_upcoming( $slug, $course ) as $c ) {
			if ( empty( $c['id'] ) || empty( $c['start'] ) || $c['start'] > $limit ) { continue; }
			$label = function_exists( 'aa_reg_range' ) ? aa_reg_range( $c['start'], $c['end'] ) : $c['start'];
			$extra = ! empty( $c['place'] ) ? $c['place'] : ( ! empty( $c['hours'] ) ? $c['hours'] : '' );
			$out[ $name ][ $c['id'] ] = array( 'label' => $label . ( $extra !== '' ? ' · ' . $extra : '' ), 'slug' => $slug );
		}
	}
	ksort( $out, SORT_NATURAL | SORT_FLAG_CASE );
	return $out;
}

function aa_sp_class_select( $name, $current = '' ) {
	$h = '<select name="' . esc_attr( $name ) . '"><option value="">Choose a class…</option>';
	foreach ( aa_sp_upcoming() as $course => $list ) {
		$h .= '<optgroup label="' . esc_attr( $course ) . '">';
		foreach ( $list as $id => $c ) {
			$h .= '<option value="' . esc_attr( $id ) . '"' . selected( $current, $id, false ) . '>' . esc_html( $course . ': ' . $c['label'] ) . '</option>';
		}
		$h .= '</optgroup>';
	}
	return $h . '</select>';
}

/** The course slug a class id belongs to, from the picker's own list. */
function aa_sp_slug_of( $cohort_id ) {
	foreach ( aa_sp_upcoming() as $list ) {
		if ( isset( $list[ $cohort_id ] ) ) { return (string) $list[ $cohort_id ]['slug']; }
	}
	return '';
}

function aa_sp_sold_add( $cohort_id, $n ) {
	if ( $cohort_id === '' ) { return; }
	$sold = (array) get_option( 'aa_reg_sold', array() );
	$sold[ $cohort_id ] = max( 0, ( isset( $sold[ $cohort_id ] ) ? (int) $sold[ $cohort_id ] : 0 ) + (int) $n );
	update_option( 'aa_reg_sold', $sold, false );
}

/** "Name, email" / "Name <email>" / "email" lines into [ [name, email], … ]. */
function aa_sp_parse_people( $text ) {
	$out = array();
	foreach ( preg_split( '/\r\n|\r|\n/', (string) $text ) as $line ) {
		if ( ! preg_match( '/[^\s<>,;]+@[^\s<>,;]+\.[^\s<>,;]+/', $line, $m ) ) { continue; }
		$email = aa_sp_email( $m[0] );
		if ( $email === '' ) { continue; }
		$name = trim( preg_replace( '/\s+/', ' ', str_replace( array( $m[0], '<', '>', ',', ';', "\t" ), ' ', $line ) ) );
		if ( ! isset( $out[ $email ] ) ) { $out[ $email ] = array( sanitize_text_field( $name ), $email ); }
	}
	return array_values( $out );
}

/* Its own entry near the top of the wp-admin menu, so the list does not depend on finding "Registrations". */
add_action( 'admin_menu', function () {
	add_menu_page( 'Students', 'Students', aa_sp_cap(), 'aa-sp-students', 'aa_sp_admin_list', 'dashicons-welcome-learn-more', 3 );
	add_submenu_page( 'aa-sp-students', 'Students', 'All students', aa_sp_cap(), 'aa-sp-students', 'aa_sp_admin_list' );
	add_submenu_page( 'aa-sp-students', 'Add students', 'Add students', aa_sp_cap(), 'aa-sp-add', 'aa_sp_admin_add' );
	add_submenu_page( 'aa-sp-students', 'Student links', 'Student links', aa_sp_cap(), 'aa-sp-links', 'aa_sp_admin_links' );
} );

/** Everyone registered, classes still to come first. Search by name or email; send dashboard links one at a time or to a ticked set. */
function aa_sp_admin_list() {
	if ( ! current_user_can( aa_sp_cap() ) ) { return; }
	$msg = '';
	if ( isset( $_POST['aa_sp_send'] ) && check_admin_referer( 'aa_sp_list' ) ) {
		$ids = isset( $_POST['sp_ids'] ) ? array_map( 'intval', (array) $_POST['sp_ids'] ) : array();
		if ( ! empty( $_POST['sp_one'] ) ) { $ids = array( (int) $_POST['sp_one'] ); }
		$n = 0;
		foreach ( $ids as $id ) {
			if ( get_post_type( $id ) === 'aa_registration' && aa_sp_send_access( $id ) ) { $n++; }
		}
		$msg = '<div class="notice notice-success"><p>' . esc_html( sprintf( 'Dashboard link emailed to %d student(s).', $n ) ) . '</p></div>';
	}
	$q     = isset( $_GET['s'] ) ? strtolower( sanitize_text_field( wp_unslash( $_GET['s'] ) ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification -- a search box
	$today = ( new DateTime( 'now', new DateTimeZone( 'America/New_York' ) ) )->format( 'Y-m-d' );
	$rows  = array();
	foreach ( get_posts( array( 'post_type' => 'aa_registration', 'post_status' => 'any', 'posts_per_page' => 300, 'no_found_rows' => true, 'orderby' => 'date', 'order' => 'DESC' ) ) as $p ) {
		$email = (string) get_post_meta( $p->ID, 'email', true );
		$name  = trim( (string) preg_replace( '/\s+—.*$/u', '', $p->post_title ) );
		if ( $q !== '' && strpos( strtolower( $name . ' ' . $email . ' ' . $p->post_title ), $q ) === false ) { continue; }
		$k      = aa_sp_class( (string) get_post_meta( $p->ID, 'cohort', true ), (string) get_post_meta( $p->ID, 'course', true ) );
		$rows[] = array( 'p' => $p, 'name' => $name, 'email' => $email, 'k' => $k, 'done' => $k['last'] !== '' && $k['last'] < $today );
	}
	usort( $rows, function ( $a, $b ) {
		if ( $a['done'] !== $b['done'] ) { return $a['done'] ? 1 : -1; }
		return $a['done'] ? strcmp( $b['k']['start'], $a['k']['start'] ) : strcmp( $a['k']['start'], $b['k']['start'] );
	} );
	echo '<div class="wrap"><h1 class="wp-heading-inline">Students</h1> <a class="page-title-action" href="' . esc_url( admin_url( 'admin.php?page=aa-sp-add' ) ) . '">Add students</a><hr class="wp-header-end">' . $msg; // phpcs:ignore WordPress.Security.EscapeOutput -- built above from escaped parts
	echo '<p>Everyone registered for a class: website checkouts and the people you added from Eventbrite, Corsizio or an invoice. Students sign in at <a href="' . esc_url( aa_sp_page_url() ) . '">' . esc_html( aa_sp_page_url() ) . '</a> with their email address.</p>';
	echo '<form method="get" style="margin:10px 0"><input type="hidden" name="page" value="aa-sp-students"><input type="search" name="s" value="' . esc_attr( $q ) . '" placeholder="Name or email"> <button class="button">Search</button></form>';
	echo '<form method="post">'; wp_nonce_field( 'aa_sp_list' );
	echo '<input type="hidden" name="aa_sp_send" value="1">';
	echo '<table class="widefat striped"><thead><tr><td style="width:28px"></td><th>Student</th><th>Class</th><th>Dates</th><th>Source</th><th>Dashboard link</th><th>Trainyard</th><th></th></tr></thead><tbody>';
	if ( ! $rows ) { echo '<tr><td colspan="8">No registrations found.</td></tr>'; }
	$cut = false;
	foreach ( $rows as $r ) {
		$id = $r['p']->ID;
		if ( $r['done'] && ! $cut ) { $cut = true; echo '<tr><th colspan="8" style="background:#f0f0f1">Classes that have finished</th></tr>'; }
		$sent = (string) get_post_meta( $id, 'sp_access_sent', true );
		$src  = (string) get_post_meta( $id, 'source', true );
		echo '<tr><td><input type="checkbox" name="sp_ids[]" value="' . (int) $id . '"></td>'
		   . '<td><strong>' . esc_html( $r['name'] !== '' ? $r['name'] : '(no name)' ) . '</strong><br>' . esc_html( $r['email'] ) . '</td>'
		   . '<td>' . esc_html( $r['k']['name'] ) . ( (int) get_post_meta( $id, 'needs_cohort', true ) === 1 ? '<br><em>dates to confirm</em>' : '' ) . '</td>'
		   . '<td>' . esc_html( aa_sp_when( $r['k'] ) ) . '</td>'
		   . '<td>' . esc_html( $src !== '' ? $src : 'Website' ) . '</td>'
		   . '<td>' . esc_html( $sent !== '' ? 'Sent ' . mysql2date( 'M j', $sent ) : 'Not sent' ) . '<br><button class="button-link" name="sp_one" value="' . (int) $id . '">' . ( $sent !== '' ? 'Send again' : 'Send now' ) . '</button></td>'
		   . '<td>' . ( get_post_meta( $id, 'trainyard_link', true ) ? 'Link set' : '—' ) . '</td>'
		   . '<td><a href="' . esc_url( (string) get_edit_post_link( $id ) ) . '">Open</a></td></tr>';
	}
	echo '</tbody></table><p><button class="button button-primary">Email the dashboard link to the ticked students</button></p></form>';
	echo '<p class="description">Open a student to move them to another class, set their Trainyard link or add links only they see.</p></div>';
}

function aa_sp_admin_add() {
	if ( ! current_user_can( aa_sp_cap() ) ) { return; }
	$msg = '';
	if ( isset( $_POST['aa_sp_add'] ) && check_admin_referer( 'aa_sp_add' ) ) {
		$cohort = sanitize_text_field( wp_unslash( isset( $_POST['sp_cohort'] ) ? $_POST['sp_cohort'] : '' ) );
		$slug   = aa_sp_slug_of( $cohort );
		$source = sanitize_text_field( wp_unslash( isset( $_POST['sp_source'] ) ? $_POST['sp_source'] : '' ) );
		$people = aa_sp_parse_people( wp_unslash( isset( $_POST['sp_people'] ) ? $_POST['sp_people'] : '' ) );
		$mail   = ! empty( $_POST['sp_mail'] );
		if ( $slug === '' ) {
			$msg = '<div class="notice notice-error"><p>Choose the class first.</p></div>';
		} elseif ( ! $people ) {
			$msg = '<div class="notice notice-error"><p>No email address found. Put one person per line, for example: <code>Jane Doe, jane@example.com</code></p></div>';
		} else {
			$added = 0; $skipped = 0; $mailed = 0;
			foreach ( $people as $p ) {
				$dup = false;
				foreach ( aa_sp_registrations( $p[1] ) as $r ) {
					if ( (string) get_post_meta( $r->ID, 'cohort', true ) === $cohort ) { $dup = true; break; }
				}
				if ( $dup ) { $skipped++; continue; }
				$id = wp_insert_post( array(
					'post_type' => 'aa_registration', 'post_status' => 'private',
					'post_title' => trim( ( $p[0] !== '' ? $p[0] : $p[1] ) . ' — ' . $cohort ),
					'meta_input' => array(
						'cohort' => $cohort, 'course' => $slug, 'needs_cohort' => 0, 'cohort_provisional' => 0, 'seats' => 1,
						'email' => $p[1], 'lang' => 'en', 'source' => $source, 'sp_manual' => 1,
						'added_by' => (int) get_current_user_id(),
					),
				) );
				if ( ! $id || is_wp_error( $id ) ) { continue; }
				$added++;
				aa_sp_sold_add( $cohort, 1 );
				if ( $mail && aa_sp_send_access( $id ) ) { $mailed++; }
			}
			$msg = '<div class="notice notice-success"><p>' . esc_html( sprintf( '%d added, %d already on this class and left as they were%s.', $added, $skipped, $mail ? sprintf( ', %d emailed their dashboard link', $mailed ) : '' ) ) . '</p></div>';
		}
	}
	echo '<div class="wrap"><h1>Add students</h1>' . $msg; // phpcs:ignore WordPress.Security.EscapeOutput -- built above from escaped parts
	echo '<p>For people who registered somewhere other than the website checkout: Eventbrite, Corsizio, an invoice. They are put on the class you choose and get the same dashboard as everyone else.</p>';
	echo '<form method="post">'; wp_nonce_field( 'aa_sp_add' );
	echo '<table class="form-table" role="presentation"><tr><th scope="row"><label>Class</label></th><td>' . aa_sp_class_select( 'sp_cohort' ) . '<p class="description">Upcoming classes, the next five months.</p></td></tr>'; // phpcs:ignore WordPress.Security.EscapeOutput
	echo '<tr><th scope="row"><label for="sp_source">Registered through</label></th><td><select name="sp_source" id="sp_source"><option>Eventbrite</option><option>Corsizio</option><option>Invoice</option><option>Other</option></select></td></tr>';
	echo '<tr><th scope="row"><label for="sp_people">Students</label></th><td><textarea name="sp_people" id="sp_people" rows="8" class="large-text code" placeholder="Jane Doe, jane@example.com&#10;John Roe, john@example.com"></textarea><p class="description">One person per line: name, then email. A pasted Eventbrite or Corsizio export works as long as each line has one email address.</p></td></tr>';
	echo '<tr><th scope="row">Email</th><td><label><input type="checkbox" name="sp_mail" value="1"> Email each person their dashboard link now</label><p class="description">Leave unticked to add them quietly. You can send the link later from each registration.</p></td></tr></table>';
	echo '<p><button class="button button-primary" name="aa_sp_add" value="1">Add to this class</button></p></form></div>';
}

function aa_sp_admin_links() {
	if ( ! current_user_can( aa_sp_cap() ) ) { return; }
	$s = aa_sp_settings();
	$courses = array();
	foreach ( aa_sp_upcoming() as $name => $list ) { $first = reset( $list ); $courses[ $first['slug'] ] = array( $name, $list ); }
	if ( isset( $_POST['aa_sp_links'] ) && check_admin_referer( 'aa_sp_links' ) ) {
		$in  = isset( $_POST['sp'] ) && is_array( $_POST['sp'] ) ? wp_unslash( $_POST['sp'] ) : array();
		$new = array();
		foreach ( $in as $key => $val ) {
			$key = preg_replace( '/[^a-z0-9:_-]/', '', strtolower( (string) $key ) );
			if ( strpos( $key, 'links:' ) === 0 ) {
				$lines = array();
				foreach ( aa_sp_parse_links( $val ) as $l ) { $lines[] = $l[0] . ' | ' . $l[1]; }
				if ( $lines ) { $new[ $key ] = implode( "\n", $lines ); }
			} elseif ( strpos( $key, 'board:' ) === 0 ) {
				$val = preg_replace( '/[^A-Za-z0-9_-]/', '', (string) $val );
				if ( $val !== '' ) { $new[ $key ] = $val; }
			}
		}
		update_option( 'aa_sp_settings', $new, false );
		$s = $new;
		echo '<div class="notice notice-success"><p>Saved.</p></div>';
	}
	$ta = function ( $key ) use ( $s ) {
		return '<textarea name="sp[' . esc_attr( $key ) . ']" rows="3" class="large-text code" placeholder="Label | https://…">' . esc_textarea( isset( $s[ $key ] ) ? $s[ $key ] : '' ) . '</textarea>';
	};
	$bd = function ( $key ) use ( $s ) {
		return '<input type="text" name="sp[' . esc_attr( $key ) . ']" value="' . esc_attr( isset( $s[ $key ] ) ? $s[ $key ] : '' ) . '" class="regular-text code" placeholder="Trainyard board id">';
	};
	echo '<div class="wrap"><h1>Student links</h1>';
	echo '<p>What students see on <a href="' . esc_url( aa_sp_page_url() ) . '">' . esc_html( aa_sp_page_url() ) . '</a>. One link per line, written as <code>Label | https://address</code>. A student sees the links for every class, then their course, then their class.</p>';
	echo '<p>Trainyard: ' . ( aa_sp_ty_ready() ? '<strong>connected</strong>. A new registration is added to the board set for its class or course, and the student\'s personal link is stored on the registration.' : '<strong>not connected</strong>. Board ids are saved but nothing is sent until <code>AA_TRAINYARD_API</code> and <code>AA_TRAINYARD_KEY</code> are defined in wp-config.php. Until then, paste each student\'s link on their registration.' ) . '</p>';
	echo '<form method="post">'; wp_nonce_field( 'aa_sp_links' );
	echo '<h2>Every class</h2>' . $ta( 'links:all' ); // phpcs:ignore WordPress.Security.EscapeOutput
	foreach ( $courses as $slug => $c ) {
		echo '<h2 style="margin-top:28px">' . esc_html( $c[0] ) . '</h2>';
		echo '<table class="form-table" role="presentation"><tr><th scope="row">Links for this course</th><td>' . $ta( 'links:course:' . $slug ) . '</td></tr>'; // phpcs:ignore WordPress.Security.EscapeOutput
		echo '<tr><th scope="row">Trainyard board</th><td>' . $bd( 'board:course:' . $slug ) . '<p class="description">Used for every class of this course unless a class below has its own.</p></td></tr>'; // phpcs:ignore WordPress.Security.EscapeOutput
		$n = 0;
		foreach ( $c[1] as $id => $row ) {
			if ( ++$n > 4 && empty( $s[ 'links:cohort:' . $id ] ) && empty( $s[ 'board:cohort:' . $id ] ) ) { continue; }
			echo '<tr><th scope="row">' . esc_html( $row['label'] ) . '</th><td>' . $ta( 'links:cohort:' . $id ) . '<p style="margin-top:6px">' . $bd( 'board:cohort:' . $id ) . '</p></td></tr>'; // phpcs:ignore WordPress.Security.EscapeOutput
		}
		echo '</table>';
	}
	/* Settings for classes that have since run are kept, not shown: carry them through the save. */
	foreach ( $s as $key => $val ) {
		$shown = $key === 'links:all';
		foreach ( $courses as $slug => $c ) {
			if ( $key === 'links:course:' . $slug || $key === 'board:course:' . $slug ) { $shown = true; }
			foreach ( $c[1] as $id => $row ) { if ( $key === 'links:cohort:' . $id || $key === 'board:cohort:' . $id ) { $shown = true; } }
		}
		if ( ! $shown ) { echo '<textarea name="sp[' . esc_attr( $key ) . ']" hidden>' . esc_textarea( $val ) . '</textarea>'; }
	}
	echo '<p><button class="button button-primary" name="aa_sp_links" value="1">Save</button></p></form></div>';
}

/* On each registration: the student's access, in one box. */
add_action( 'add_meta_boxes_aa_registration', function () {
	add_meta_box( 'aa-sp-student', 'Student access', 'aa_sp_metabox', 'aa_registration', 'normal', 'high' );
} );

function aa_sp_metabox( $post ) {
	$email  = (string) get_post_meta( $post->ID, 'email', true );
	$cohort = (string) get_post_meta( $post->ID, 'cohort', true );
	$k      = aa_sp_class( $cohort, (string) get_post_meta( $post->ID, 'course', true ) );
	$sent   = (string) get_post_meta( $post->ID, 'sp_access_sent', true );
	$note   = (string) get_post_meta( $post->ID, 'trainyard_note', true );
	$src    = (string) get_post_meta( $post->ID, 'source', true );
	wp_nonce_field( 'aa_sp_box', 'aa_sp_box_nonce' );
	echo '<table class="form-table" role="presentation">';
	echo '<tr><th scope="row">Student</th><td><strong>' . esc_html( $email !== '' ? $email : 'No email on this registration' ) . '</strong>' . ( $src !== '' ? ' · registered through ' . esc_html( $src ) : ' · website checkout' ) . '</td></tr>';
	echo '<tr><th scope="row">Class</th><td>' . esc_html( $k['name'] . ( aa_sp_when( $k ) !== '' ? ', ' . aa_sp_when( $k ) : '' ) ) . '<br><code>' . esc_html( $cohort ) . '</code></td></tr>';
	echo '<tr><th scope="row"><label>Move to another class</label></th><td>' . aa_sp_class_select( 'sp_move' ) . '<p><label><input type="checkbox" name="sp_move_mail" value="1"> Email the student the new dates</label></p><p class="description">Changes the class on this registration. The payment is not touched.</p></td></tr>'; // phpcs:ignore WordPress.Security.EscapeOutput
	echo '<tr><th scope="row"><label for="sp_ty">Trainyard student link</label></th><td><input type="url" id="sp_ty" name="sp_ty" class="large-text code" value="' . esc_attr( (string) get_post_meta( $post->ID, 'trainyard_link', true ) ) . '" placeholder="https://…/join/…">'
	   . ( $note !== '' ? '<p class="description" style="color:#B32D2E">' . esc_html( $note ) . '</p>' : '' )
	   . ( aa_sp_ty_ready() ? '<p><label><input type="checkbox" name="sp_ty_make" value="1"> Create the link on Trainyard now</label></p>' : '' ) . '</td></tr>';
	echo '<tr><th scope="row"><label for="sp_links">Extra links for this student</label></th><td><textarea id="sp_links" name="sp_links" rows="3" class="large-text code" placeholder="Label | https://…">' . esc_textarea( (string) get_post_meta( $post->ID, 'sp_links', true ) ) . '</textarea></td></tr>';
	echo '<tr><th scope="row">Dashboard link</th><td><label><input type="checkbox" name="sp_send" value="1"> Email this student their dashboard link when I click Update</label><p class="description">' . ( $sent !== '' ? 'Last sent ' . esc_html( $sent ) . '.' : 'Not sent yet.' ) . '</p></td></tr>';
	echo '</table>';
}

add_action( 'save_post_aa_registration', function ( $post_id ) {
	if ( ! isset( $_POST['aa_sp_box_nonce'] ) || ! wp_verify_nonce( sanitize_text_field( wp_unslash( $_POST['aa_sp_box_nonce'] ) ), 'aa_sp_box' ) ) { return; }
	if ( ( defined( 'DOING_AUTOSAVE' ) && DOING_AUTOSAVE ) || ! current_user_can( aa_sp_cap() ) ) { return; }

	update_post_meta( $post_id, 'trainyard_link', esc_url_raw( wp_unslash( isset( $_POST['sp_ty'] ) ? $_POST['sp_ty'] : '' ), array( 'http', 'https' ) ) );
	$lines = array();
	foreach ( aa_sp_parse_links( wp_unslash( isset( $_POST['sp_links'] ) ? $_POST['sp_links'] : '' ) ) as $l ) { $lines[] = $l[0] . ' | ' . $l[1]; }
	update_post_meta( $post_id, 'sp_links', implode( "\n", $lines ) );

	$to   = sanitize_text_field( wp_unslash( isset( $_POST['sp_move'] ) ? $_POST['sp_move'] : '' ) );
	$from = (string) get_post_meta( $post_id, 'cohort', true );
	$slug = $to !== '' ? aa_sp_slug_of( $to ) : '';
	if ( $slug !== '' && $to !== $from ) {
		$seats = max( 1, (int) get_post_meta( $post_id, 'seats', true ) );
		aa_sp_sold_add( $from, -$seats );
		aa_sp_sold_add( $to, $seats );
		update_post_meta( $post_id, 'cohort', $to );
		update_post_meta( $post_id, 'course', $slug );
		update_post_meta( $post_id, 'needs_cohort', 0 );
		update_post_meta( $post_id, 'cohort_provisional', 0 );
		add_post_meta( $post_id, 'moved_from', $from . ' @ ' . current_time( 'mysql' ) );
		delete_post_meta( $post_id, 'trainyard_link' );   // the old link opened the old class's board
		$name = trim( (string) preg_replace( '/\s+—.*$/u', '', get_the_title( $post_id ) ) );
		global $wpdb;
		$wpdb->update( $wpdb->posts, array( 'post_title' => trim( $name . ' — ' . $to ) ), array( 'ID' => $post_id ) );
		clean_post_cache( $post_id );
		if ( ! empty( $_POST['sp_move_mail'] ) ) {
			$email = aa_sp_email( get_post_meta( $post_id, 'email', true ) );
			$k     = aa_sp_class( $to, $slug );
			if ( $email !== '' ) {
				aa_sp_mail( $email, 'Your new class dates: ' . $k['name'], array(
					$name !== '' ? 'Hi ' . $name . ',' : 'Hello,',
					'We have moved your registration. Your class is now ' . $k['name'] . ( aa_sp_when( $k ) !== '' ? ', ' . aa_sp_when( $k ) : '' ) . ( $k['hours'] !== '' ? ' (' . $k['hours'] . ')' : '' ) . '.',
					'Your class dashboard shows the new dates and links. If these dates do not work for you, reply to this email and we will find ones that do.',
				), array( 'Open my class dashboard', aa_sp_issue_link( $email, 7 * DAY_IN_SECONDS ) ) );
			}
		}
	}
	if ( ! empty( $_POST['sp_ty_make'] ) || ( $slug !== '' && $to !== $from && aa_sp_ty_ready() ) ) {
		delete_post_meta( $post_id, 'trainyard_link' );
		$why = aa_sp_ty_enroll( $post_id );
		if ( $why !== '' ) { update_post_meta( $post_id, 'trainyard_note', $why ); } else { delete_post_meta( $post_id, 'trainyard_note' ); }
	}
	if ( ! empty( $_POST['sp_send'] ) ) { aa_sp_send_access( $post_id ); }
}, 20 );

/* The list itself: who, which class, where they came from, what they have been given. */
add_filter( 'manage_aa_registration_posts_columns', function ( $cols ) {
	$out = array();
	foreach ( $cols as $k => $v ) {
		$out[ $k ] = $v;
		if ( $k === 'title' ) { $out['sp_email'] = 'Email'; $out['sp_class'] = 'Class'; $out['sp_source'] = 'Source'; $out['sp_access'] = 'Dashboard'; }
	}
	return $out;
}, 20 );
add_action( 'manage_aa_registration_posts_custom_column', function ( $col, $id ) {
	if ( $col === 'sp_email' ) { echo esc_html( (string) get_post_meta( $id, 'email', true ) ); }
	if ( $col === 'sp_class' ) {
		$k = aa_sp_class( (string) get_post_meta( $id, 'cohort', true ), (string) get_post_meta( $id, 'course', true ) );
		echo esc_html( $k['name'] ) . '<br>' . esc_html( aa_sp_when( $k ) );
	}
	if ( $col === 'sp_source' ) { $s = (string) get_post_meta( $id, 'source', true ); echo esc_html( $s !== '' ? $s : 'Website' ); }
	if ( $col === 'sp_access' ) {
		$sent = (string) get_post_meta( $id, 'sp_access_sent', true );
		echo esc_html( $sent !== '' ? 'Link sent ' . mysql2date( 'M j', $sent ) : 'Link not sent' );
		echo '<br>' . ( get_post_meta( $id, 'trainyard_link', true ) ? 'Trainyard link set' : 'No Trainyard link' );
	}
}, 20, 2 );

endif;
