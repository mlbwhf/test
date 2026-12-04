<?php
/**
 * Template Name: RentNova Home (Guest-facing)
 *
 * Drop-in guest-facing homepage — search / book above the fold with a
 * clearly-marked slot for the Lodgify booking-widget shortcode.
 * Featured stays, why-book-direct, "own a home like this?" band to
 * List With Us, and the compliance strip (STR license / MAT / insurance)
 * that Toronto STR rules require. Self-contained: all CSS scoped under
 * `.rnbp` and printed inline; no dependency on the active theme.
 *
 * HOW TO USE
 * 1. Copy this file into the active (or child) theme folder.
 * 2. Pages → Add New (title: "Home").
 * 3. Page Attributes → Template → "RentNova Home (Guest-facing)".
 * 4. Publish. Settings → Reading → static Home page → this page.
 *
 * BEFORE GO-LIVE (see RUNBOOK-golive.md):
 *  - Replace the [rentnova-search] block below with your actual
 *    Lodgify search shortcode (e.g. [lodgify-search-bar]).
 *  - Swap the hero image URL and stay cards for real listings.
 *  - Replace every occurrence of the token [STR-LICENSE] with the
 *    real Toronto STR licence number once issued.
 *  - Confirm the "$1M" and "6% MAT" numbers are still accurate.
 *
 * @package rentnova-dropin
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

// ===== LISTINGS (homepage carousel) =====
// One entry per listing. The carousel builds its slides, dots and counter from
// this list, so adding a listing means copying a block and editing it.
// 'url' takes a page path (/stays/...) or a full Airbnb / direct-booking link.
// 'pitch', 'sleeps', 'min', 'price' and 'cta' are optional; empty ones are hidden.
$rn_stays = array(
	array(
		'name'   => 'The Two-Story Home',
		'loc'    => 'Erin Mills · Mississauga',
		'pitch'  => 'The whole house: four bedrooms with room for six, set up for longer stays.',
		'beds'   => '4',
		'sleeps' => '6',
		'min'    => '15',
		'price'  => '167',
		'url'    => '/stays/erin-mills-house/',
		'img'    => 'https://rent-nova.com/wp-content/uploads/2026/05/6019-featherhead-crescent-mississauga-W4633966-1.jpg',
	),
	array(
		'name'   => 'The Erin Mills Suite',
		'loc'    => 'Erin Mills · Mississauga',
		'pitch'  => 'A one-bedroom suite for two, bookable from three nights.',
		'beds'   => '1',
		'sleeps' => '2',
		'min'    => '3',
		'price'  => '65',
		'url'    => '/stays/erin-mills-suite/',
		'img'    => 'https://rent-nova.com/wp-content/uploads/2026/05/Bedroom-1-scaled.jpg',
	),
	array(
		'name'   => 'The Meadowvale Suite',
		'loc'    => 'Meadowvale · Mississauga',
		'pitch'  => 'A bright one-bedroom suite with its own living room, full kitchen and in-suite laundry.',
		'beds'   => '1',
		'sleeps' => '',
		'min'    => '',
		'price'  => '',
		'url'    => '/contact/',
		'cta'    => 'Ask about dates →',
		// Relative 'img' paths load from the active theme folder (upload rentnova/images/ there).
		'img'    => 'images/meadowvale/01-bedroom.jpg',
	),
);

// One place to edit compliance placeholders. Search RUNBOOK-golive.md for details.
$rn_str_license = '[STR-LICENSE]';   // Toronto STR licence (issued by City of Toronto).
$rn_mat_pct     = '6%';              // Ontario / Toronto Municipal Accommodation Tax.
$rn_insurance   = '$1M';             // Guest liability + property coverage per stay.
$rn_hero_img    = 'https://rent-nova.com/wp-content/uploads/2026/05/6019-featherhead-crescent-mississauga-W4633966-1.jpg';

get_header();
?>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800;900&family=Hanken+Grotesk:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">

<style>
/* ===== RentNova Home (guest) — scoped drop-in styles ===== */
.rnbp{
  width:100vw; position:relative; left:50%; right:50%;
  margin-left:-50vw; margin-right:-50vw;
  --rn-ink:#16241b; --rn-ink2:#1a1a17; --rn-paper:#f1efe8; --rn-paper2:#e9e5da;
  --rn-terra:#c45e35; --rn-sand:#e0a583; --rn-muted:#5a574c; --rn-line:#d8d3c5;
  --rn-mint:#8ba090; --rn-pad:56px; --rn-max:1320px;
  font-family:'Hanken Grotesk',system-ui,-apple-system,sans-serif;
  color:var(--rn-ink2); background:var(--rn-paper); line-height:1.5;
  -webkit-font-smoothing:antialiased; box-sizing:border-box;
}
.rnbp *,.rnbp *::before,.rnbp *::after{ box-sizing:border-box; }
.rnbp h1,.rnbp h2,.rnbp h3{ margin:0; }
.rnbp a{ color:inherit; text-decoration:none; }
.rnbp__sec{ max-width:var(--rn-max); margin:0 auto; padding:64px var(--rn-pad); }
.rnbp__eyebrow{ font-family:'IBM Plex Mono',monospace; font-size:12px; letter-spacing:.16em; color:var(--rn-sand); text-transform:uppercase; }
.rnbp__btn{ display:inline-block; font-size:15px; font-weight:700; padding:14px 24px; border-radius:4px; cursor:pointer; border:none; }
.rnbp__btn--terra{ background:var(--rn-terra); color:#fff; }
.rnbp__h2{ font-family:'Archivo',sans-serif; font-weight:800; letter-spacing:-.03em; font-size:44px; line-height:1; }

/* hero with search */
.rnbp__hero{ position:relative; color:var(--rn-paper); background-color:#0f1a13; background-size:cover; background-position:center; background-repeat:no-repeat; }
.rnbp__hero::before{ content:""; position:absolute; inset:0; background:linear-gradient(180deg, rgba(15,26,19,0.35) 0%, rgba(15,26,19,0.72) 100%); }
.rnbp__hero-in{ position:relative; max-width:var(--rn-max); margin:0 auto; padding:80px var(--rn-pad) 60px; }
.rnbp__hero h1{ font-family:'Archivo',sans-serif; font-size:72px; font-weight:900; line-height:.95; letter-spacing:-.04em; margin:22px 0 20px; max-width:820px; color:#fff; }
.rnbp__hero h1 em{ color:var(--rn-sand); font-style:normal; }
.rnbp__lead{ font-size:19px; line-height:1.55; color:#e6ebe4; margin:0 0 40px; max-width:560px; }

/* search widget (fallback UI — replaced by Lodgify shortcode at deploy) */
.rnbp__search{ background:rgba(20,32,24,0.85); border:1px solid rgba(255,255,255,0.14); border-radius:8px; padding:14px; display:grid; grid-template-columns:1.4fr 1fr 1fr .9fr auto; gap:2px; max-width:960px; }
.rnbp__search label{ display:flex; flex-direction:column; padding:12px 16px; background:rgba(255,255,255,0.03); }
.rnbp__search span{ font-family:'IBM Plex Mono',monospace; font-size:10.5px; letter-spacing:.16em; color:var(--rn-sand); text-transform:uppercase; margin-bottom:4px; }
.rnbp__search input, .rnbp__search select{ font:inherit; background:transparent; border:none; color:#fff; padding:0; font-size:15px; font-weight:600; }
.rnbp__search input:focus, .rnbp__search select:focus{ outline:none; }
.rnbp__search input::placeholder{ color:rgba(255,255,255,0.45); }
.rnbp__search option{ background:var(--rn-ink); color:#fff; }
.rnbp__search-btn{ background:var(--rn-terra); color:#fff; padding:0 28px; border-radius:4px; font-weight:700; font-size:15px; border:none; cursor:pointer; }

/* trust bar */
.rnbp__trust{ background:var(--rn-paper2); border-bottom:1px solid var(--rn-line); }
.rnbp__trust-in{ max-width:var(--rn-max); margin:0 auto; padding:16px var(--rn-pad); display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:16px; font-family:'IBM Plex Mono',monospace; font-size:11.5px; letter-spacing:.16em; color:var(--rn-muted); text-transform:uppercase; }
.rnbp__trust b{ color:var(--rn-terra); }

/* section head */
.rnbp__head{ display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:36px; gap:24px; }
.rnbp__note{ font-size:15px; color:var(--rn-muted); max-width:280px; text-align:right; margin:0; }

/* why direct */
.rnbp__why{ display:grid; grid-template-columns:repeat(3,1fr); border:1px solid var(--rn-line); border-radius:8px; overflow:hidden; background:#fff; }
.rnbp__why-c{ padding:32px; border-right:1px solid var(--rn-line); }
.rnbp__why-c:last-child{ border-right:none; }
.rnbp__why-no{ font-family:'IBM Plex Mono',monospace; font-size:11.5px; letter-spacing:.16em; color:var(--rn-terra); text-transform:uppercase; margin-bottom:16px; }
.rnbp__why-c h3{ font-family:'Archivo',sans-serif; font-size:22px; font-weight:800; letter-spacing:-.01em; margin:0 0 10px; }
.rnbp__why-c p{ font-size:15px; line-height:1.55; color:var(--rn-muted); margin:0; }

/* list-with-us band */
.rnbp__lwu{ max-width:calc(var(--rn-max) - var(--rn-pad)*2); margin:0 auto; background:var(--rn-ink); color:var(--rn-paper); border-radius:10px; padding:40px 44px; display:flex; justify-content:space-between; align-items:center; gap:32px; }
.rnbp__lwu-l{ font-family:'IBM Plex Mono',monospace; font-size:11px; letter-spacing:.16em; color:var(--rn-sand); text-transform:uppercase; margin-bottom:10px; }
.rnbp__lwu h3{ font-family:'Archivo',sans-serif; font-size:28px; font-weight:800; letter-spacing:-.02em; margin:0; line-height:1.05; }
.rnbp__lwu h3 em{ color:var(--rn-sand); font-style:normal; }
.rnbp__lwu p{ font-size:14.5px; color:#c8d2c8; margin:8px 0 0; max-width:520px; }

/* compliance strip */
.rnbp__comply{ background:var(--rn-paper2); border-top:1px solid var(--rn-line); border-bottom:1px solid var(--rn-line); }
.rnbp__comply-in{ max-width:var(--rn-max); margin:0 auto; padding:20px var(--rn-pad); display:grid; grid-template-columns:repeat(3,1fr); gap:24px; }
.rnbp__comply-c strong{ display:block; font-family:'IBM Plex Mono',monospace; font-size:10.5px; letter-spacing:.16em; color:var(--rn-terra); text-transform:uppercase; margin-bottom:4px; }
.rnbp__comply-c span{ font-size:13.5px; color:var(--rn-ink2); font-weight:600; }
.rnbp__comply-c mark{ background:none; color:var(--rn-muted); font-weight:400; }

@media (max-width:1100px){
  .rnbp__hero h1{ font-size:56px; }
  .rnbp__search{ grid-template-columns:1fr 1fr; }
  .rnbp__search-btn{ grid-column:1/-1; padding:14px 0; }
}
@media (max-width:860px){
  .rnbp{ --rn-pad:28px; }
  .rnbp__hero-in{ padding:56px 28px; }
  .rnbp__hero h1{ font-size:40px; }
  .rnbp__search{ grid-template-columns:1fr; }
  .rnbp__why{ grid-template-columns:1fr; }
  .rnbp__why-c{ border-right:none; border-bottom:1px solid var(--rn-line); }
  .rnbp__why-c:last-child{ border-bottom:none; }
  .rnbp__lwu{ flex-direction:column; align-items:flex-start; padding:32px; }
  .rnbp__comply-in{ grid-template-columns:1fr; }
  .rnbp__h2{ font-size:32px; }
  .rnbp__head{ flex-direction:column; align-items:flex-start; }
  .rnbp__note{ text-align:left; }
}
/* ===== Rotating listings (one at a time) ===== */
.rn-staysrot{ max-width:1320px; margin:0 auto; padding:64px 56px; font-family:'Hanken Grotesk',system-ui,-apple-system,sans-serif; color:#1a1a17; box-sizing:border-box; }
.rn-staysrot *,.rn-staysrot *::before,.rn-staysrot *::after{ box-sizing:border-box; }
.rn-staysrot h2,.rn-staysrot h3,.rn-staysrot p{ margin:0; }
.rn-staysrot__head{ display:flex; justify-content:space-between; align-items:flex-end; gap:24px; flex-wrap:wrap; margin-bottom:36px; }
.rn-staysrot .rn-staysrot__title{ font-family:'Archivo',sans-serif; font-weight:800; letter-spacing:-.03em; font-size:46px; line-height:1; color:#1a1a17; max-width:640px; }
.rn-staysrot .rn-staysrot__note{ font-size:15px; color:#5a574c; max-width:300px; text-align:right; }
.rn-staysrot a.rn-staysrot__all{ font-size:15px; font-weight:700; color:#c45e35; text-decoration:none; }
.rn-staysrot__viewer{ border:1px solid #d8d3c5; border-radius:10px; background:#fff; overflow:hidden; }
.rn-staysrot__track{ display:grid; }
.rn-staysrot__slide{ grid-area:1 / 1; display:grid; grid-template-columns:1.2fr 1fr; min-height:460px; opacity:0; visibility:hidden; transition:opacity .55s ease, visibility .55s ease; }
.rn-staysrot__slide[data-active="true"]{ opacity:1; visibility:visible; }
.rn-staysrot img.rn-staysrot__photo{ width:100%; height:100%; min-height:320px; max-width:none; object-fit:cover; background:#e9e5da; display:block; border-radius:0; }
.rn-staysrot__body{ padding:48px 44px; display:flex; flex-direction:column; justify-content:space-between; gap:24px; }
.rn-staysrot__loc{ font-family:'IBM Plex Mono',monospace; font-size:11px; letter-spacing:.14em; color:#c45e35; text-transform:uppercase; margin-bottom:12px; }
.rn-staysrot .rn-staysrot__name{ font-family:'Archivo',sans-serif; font-size:40px; font-weight:800; letter-spacing:-.025em; line-height:1.05; color:#1a1a17; margin:0 0 14px; }
.rn-staysrot .rn-staysrot__pitch{ font-size:16px; line-height:1.55; color:#5a574c; margin:0 0 20px; }
.rn-staysrot__meta{ display:flex; gap:24px; flex-wrap:wrap; padding-top:20px; border-top:1px solid #d8d3c5; }
.rn-staysrot__meta span{ display:flex; flex-direction:column; gap:2px; }
.rn-staysrot__meta em{ font-style:normal; font-family:'IBM Plex Mono',monospace; font-size:10.5px; letter-spacing:.14em; color:#8a8576; text-transform:uppercase; }
.rn-staysrot__meta b{ font-family:'Archivo',sans-serif; font-size:17px; font-weight:800; color:#1a1a17; }
.rn-staysrot__foot{ display:flex; justify-content:space-between; align-items:flex-end; gap:16px; }
.rn-staysrot__price b{ font-family:'Archivo',sans-serif; font-size:40px; font-weight:800; display:block; color:#1a1a17; line-height:1; }
.rn-staysrot__price span{ font-family:'IBM Plex Mono',monospace; font-size:12px; letter-spacing:.1em; color:#8a8576; text-transform:uppercase; }
.rn-staysrot a.rn-staysrot__btn{ display:inline-block; background:#c45e35; color:#fff; font-size:15px; font-weight:700; padding:14px 24px; border-radius:4px; text-decoration:none; white-space:nowrap; transition:transform .15s ease, filter .15s ease; }
.rn-staysrot a.rn-staysrot__btn:hover{ color:#fff; transform:translateY(-1px); filter:brightness(1.05); }
.rn-staysrot__controls{ display:flex; justify-content:space-between; align-items:center; gap:16px; margin-top:24px; }
.rn-staysrot__nav,.rn-staysrot__dots{ display:flex; gap:10px; align-items:center; }
.rn-staysrot button.rn-staysrot__arrow{ width:46px; height:46px; padding:0; border-radius:50%; border:1px solid #d8d3c5; background:#fff; color:#1a1a17; box-shadow:none; cursor:pointer; display:flex; align-items:center; justify-content:center; font-family:'IBM Plex Mono',monospace; font-size:18px; line-height:1; transition:background .15s ease, border-color .15s ease, color .15s ease; }
.rn-staysrot button.rn-staysrot__arrow:hover,.rn-staysrot button.rn-staysrot__arrow:focus-visible{ background:#f1efe8; border-color:#c45e35; color:#c45e35; box-shadow:none; }
.rn-staysrot button.rn-staysrot__dot{ width:36px; height:4px; padding:0; border:none; border-radius:2px; background:#d8d3c5; box-shadow:none; cursor:pointer; transition:background .2s ease, width .2s ease; }
.rn-staysrot button.rn-staysrot__dot:hover{ background:#8ba090; box-shadow:none; }
.rn-staysrot button.rn-staysrot__dot[aria-current="true"]{ width:56px; background:#c45e35; }
.rn-staysrot__counter{ font-family:'IBM Plex Mono',monospace; font-size:11px; letter-spacing:.14em; color:#8ba090; min-width:70px; text-align:right; }
.rn-staysrot__counter b{ color:#1a1a17; font-weight:500; }
.rn-staysrot[data-single] .rn-staysrot__controls{ display:none; }
@media (max-width:1100px){
	.rn-staysrot .rn-staysrot__title{ font-size:36px; }
	.rn-staysrot .rn-staysrot__name{ font-size:32px; }
	.rn-staysrot__body{ padding:36px 32px; }
}
@media (max-width:860px){
	.rn-staysrot{ padding:48px 28px; }
	.rn-staysrot__head{ flex-direction:column; align-items:flex-start; }
	.rn-staysrot .rn-staysrot__note{ text-align:left; }
	.rn-staysrot__slide{ grid-template-columns:1fr; min-height:0; }
	.rn-staysrot img.rn-staysrot__photo{ height:240px; min-height:0; }
	.rn-staysrot__body{ padding:28px 24px; gap:18px; }
	.rn-staysrot .rn-staysrot__name{ font-size:26px; }
	.rn-staysrot__foot{ flex-direction:column; align-items:flex-start; }
}
@media (prefers-reduced-motion:reduce){ .rn-staysrot__slide{ transition:none; } }
</style>

<div class="rnbp">

	<!-- HERO with SEARCH -->
	<section class="rnbp__hero" style="background-image:url('<?php echo esc_url( $rn_hero_img ); ?>');">
		<div class="rnbp__hero-in">
			<div class="rnbp__eyebrow">Direct-book · Mississauga &amp; GTA</div>
			<h1>Stay in a home<br>we <em>built to be lived in</em>.</h1>
			<p class="rnbp__lead">Direct-book short stays around Mississauga, Oakville, Burlington, Hamilton and Milton. No platform fees, no surprise cleaning charges — just the key code and coffee in the cupboard.</p>

			<?php
			// ===== SEARCH WIDGET =====
			// After the Lodgify WP plugin is installed and connected, replace this
			// entire block with the Lodgify search shortcode, e.g.:
			//   echo do_shortcode( '[lodgify-search-bar]' );
			// The static markup below is a visual placeholder only — it does not
			// perform a real search.
			?>
			<form class="rnbp__search" method="get" action="#">
				<label><span>Where</span><input type="text" name="dest" placeholder="Mississauga, ON" value="Mississauga, ON"></label>
				<label><span>Check in</span><input type="date" name="in"></label>
				<label><span>Check out</span><input type="date" name="out"></label>
				<label><span>Guests</span><select name="guests"><option>1 guest</option><option>2 guests</option><option>3 guests</option><option>4 guests</option><option>5+ guests</option></select></label>
				<button type="submit" class="rnbp__search-btn">Search →</button>
			</form>
		</div>
	</section>

	<!-- TRUST BAR -->
	<div class="rnbp__trust">
		<div class="rnbp__trust-in">
			<span><b>✦</b> Book direct · no platform fees</span>
			<span><b>✦</b> Real hosts · local, on-call</span>
			<span><b>✦</b> Every stay insured to <?php echo esc_html( $rn_insurance ); ?></span>
			<span><b>✦</b> Licensed &amp; MAT-remitting operator</span>
		</div>
	</div>

	<!-- LISTINGS CAROUSEL (edit listings in $rn_stays at the top of this file) -->
	<section class="rn-staysrot" id="stays" aria-roledescription="carousel" aria-label="Homes ready to book" data-interval="6000">
		<div class="rn-staysrot__head">
			<h2 class="rn-staysrot__title">Homes ready to book.</h2>
			<a class="rn-staysrot__all" href="<?php echo esc_url( home_url( '/stays/' ) ); ?>">View all stays →</a>
		</div>
		<div class="rn-staysrot__viewer">
			<div class="rn-staysrot__track">
				<?php foreach ( $rn_stays as $i => $s ) : ?>
					<?php
					$href = preg_match( '#^https?://#', $s['url'] ) ? $s['url'] : home_url( $s['url'] );
					$img  = preg_match( '#^https?://#', $s['img'] ) ? $s['img'] : get_stylesheet_directory_uri() . '/' . $s['img'];
					?>
					<article class="rn-staysrot__slide"<?php echo 0 === $i ? ' data-active="true"' : ''; ?> aria-roledescription="slide" aria-label="<?php echo esc_attr( ( $i + 1 ) . ' of ' . count( $rn_stays ) . ': ' . $s['name'] ); ?>">
						<img class="rn-staysrot__photo" src="<?php echo esc_url( $img ); ?>" alt="<?php echo esc_attr( $s['name'] ); ?>"<?php echo 0 === $i ? '' : ' loading="lazy"'; ?>>
						<div class="rn-staysrot__body">
							<div>
								<div class="rn-staysrot__loc"><?php echo esc_html( $s['loc'] ); ?></div>
								<h3 class="rn-staysrot__name"><?php echo esc_html( $s['name'] ); ?></h3>
								<?php if ( ! empty( $s['pitch'] ) ) : ?><p class="rn-staysrot__pitch"><?php echo esc_html( $s['pitch'] ); ?></p><?php endif; ?>
								<div class="rn-staysrot__meta">
									<?php foreach ( array( 'beds' => 'Bedrooms', 'sleeps' => 'Sleeps', 'min' => 'Min nights' ) as $k => $label ) : ?>
										<?php if ( ! empty( $s[ $k ] ) ) : ?><span><em><?php echo esc_html( $label ); ?></em><b><?php echo esc_html( $s[ $k ] ); ?></b></span><?php endif; ?>
									<?php endforeach; ?>
								</div>
							</div>
							<div class="rn-staysrot__foot">
								<?php if ( ! empty( $s['price'] ) ) : ?><div class="rn-staysrot__price"><b>$<?php echo esc_html( $s['price'] ); ?></b><span>/ night</span></div><?php else : ?><div></div><?php endif; ?>
								<a class="rn-staysrot__btn" href="<?php echo esc_url( $href ); ?>"><?php echo esc_html( ! empty( $s['cta'] ) ? $s['cta'] : 'Book this stay →' ); ?></a>
							</div>
						</div>
					</article>
				<?php endforeach; ?>
			</div>
		</div>
		<div class="rn-staysrot__controls">
			<div class="rn-staysrot__nav">
				<button type="button" class="rn-staysrot__arrow" data-nav="prev" aria-label="Previous listing">←</button>
				<button type="button" class="rn-staysrot__arrow" data-nav="next" aria-label="Next listing">→</button>
			</div>
			<div class="rn-staysrot__dots"></div>
			<div class="rn-staysrot__counter"><b class="rn-staysrot__num">1</b> / <span class="rn-staysrot__total"><?php echo count( $rn_stays ); ?></span></div>
		</div>
	</section>

	<!-- WHY BOOK DIRECT -->
	<section class="rnbp__sec" style="padding-top:0;">
		<div class="rnbp__head">
			<h2 class="rnbp__h2">Why book direct.</h2>
			<p class="rnbp__note">The reason we built this instead of just running Airbnb listings.</p>
		</div>
		<div class="rnbp__why">
			<div class="rnbp__why-c">
				<div class="rnbp__why-no">01 — Cheaper</div>
				<h3>No platform fees</h3>
				<p>Airbnb and Booking.com typically add 14–20% on top of the nightly rate for guests. Booking direct with us skips it entirely.</p>
			</div>
			<div class="rnbp__why-c">
				<div class="rnbp__why-no">02 — Faster</div>
				<h3>Direct line to real humans</h3>
				<p>Text or call the same person who designed the unit. No shift-handoff, no chatbot triage, no "escalating your case."</p>
			</div>
			<div class="rnbp__why-c">
				<div class="rnbp__why-no">03 — Better</div>
				<h3>The stay we'd want</h3>
				<p>Real espresso, actual pillows, working heat. We stay in every unit ourselves before it goes live — and after.</p>
			</div>
		</div>
	</section>

	<!-- LIST WITH US BAND -->
	<section style="padding:0 var(--rn-pad) 64px;">
		<div class="rnbp__lwu">
			<div>
				<div class="rnbp__lwu-l">Own a home like these?</div>
				<h3>List your home.<br>Turn it into <em>legal income</em>.</h3>
				<p>We design, build, furnish, list and run legal short-stay units on your lot. One team, one contract, monthly statements.</p>
			</div>
			<a class="rnbp__btn rnbp__btn--terra" href="<?php echo esc_url( home_url( '/list-with-us/' ) ); ?>">List with us →</a>
		</div>
	</section>

	<!-- COMPLIANCE STRIP -->
	<div class="rnbp__comply">
		<div class="rnbp__comply-in">
			<div class="rnbp__comply-c">
				<strong>Toronto STR license</strong>
				<span>#<?php echo esc_html( $rn_str_license ); ?> · <mark>displayed on every stay confirmation</mark></span>
			</div>
			<div class="rnbp__comply-c">
				<strong>MAT included</strong>
				<span>Toronto Municipal Accommodation Tax (<?php echo esc_html( $rn_mat_pct ); ?>) already in the nightly rate — <mark>no surprise line item</mark></span>
			</div>
			<div class="rnbp__comply-c">
				<strong>Insured to <?php echo esc_html( $rn_insurance ); ?></strong>
				<span>Every guest stay covered by short-term rental liability + property insurance</span>
			</div>
		</div>
	</div>

</div>

<script>
( function () {
	document.querySelectorAll( '.rn-staysrot:not([data-rot-ready])' ).forEach( function ( root ) {
		root.setAttribute( 'data-rot-ready', '1' );
		var slides = root.querySelectorAll( '.rn-staysrot__slide' );
		if ( slides.length < 2 ) { root.setAttribute( 'data-single', '' ); return; }

		var dotsWrap = root.querySelector( '.rn-staysrot__dots' );
		var numEl = root.querySelector( '.rn-staysrot__num' );
		var interval = parseInt( root.getAttribute( 'data-interval' ), 10 ) || 6000;
		var reduced = window.matchMedia && window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches;
		var idx = 0, timer = null, hold = false, onscreen = true;

		root.querySelector( '.rn-staysrot__total' ).textContent = slides.length;
		slides.forEach( function ( _, i ) {
			var d = document.createElement( 'button' );
			d.type = 'button';
			d.className = 'rn-staysrot__dot';
			d.setAttribute( 'aria-label', 'Show listing ' + ( i + 1 ) );
			d.addEventListener( 'click', function () { go( i ); } );
			dotsWrap.appendChild( d );
		} );
		var dots = dotsWrap.querySelectorAll( '.rn-staysrot__dot' );

		function go( to ) {
			idx = ( to + slides.length ) % slides.length;
			slides.forEach( function ( s, i ) { if ( i === idx ) { s.setAttribute( 'data-active', 'true' ); } else { s.removeAttribute( 'data-active' ); } } );
			dots.forEach( function ( d, i ) { if ( i === idx ) { d.setAttribute( 'aria-current', 'true' ); } else { d.removeAttribute( 'aria-current' ); } } );
			numEl.textContent = idx + 1;
			sync();
		}
		function sync() {
			if ( timer ) { clearInterval( timer ); timer = null; }
			if ( ! reduced && ! hold && onscreen ) { timer = setInterval( function () { go( idx + 1 ); }, interval ); }
		}

		root.querySelector( '[data-nav="prev"]' ).addEventListener( 'click', function () { go( idx - 1 ); } );
		root.querySelector( '[data-nav="next"]' ).addEventListener( 'click', function () { go( idx + 1 ); } );
		root.addEventListener( 'mouseenter', function () { hold = true; sync(); } );
		root.addEventListener( 'mouseleave', function () { hold = false; sync(); } );
		root.addEventListener( 'focusin', function () { hold = true; sync(); } );
		root.addEventListener( 'focusout', function ( e ) { if ( ! root.contains( e.relatedTarget ) ) { hold = false; sync(); } } );
		root.addEventListener( 'keydown', function ( e ) {
			if ( e.key === 'ArrowLeft' ) { go( idx - 1 ); }
			if ( e.key === 'ArrowRight' ) { go( idx + 1 ); }
		} );
		if ( 'IntersectionObserver' in window ) {
			new IntersectionObserver( function ( entries ) { onscreen = entries[0].isIntersecting; sync(); }, { threshold: 0.25 } ).observe( root );
		}
		go( 0 );
	} );
} )();
</script>

<?php
get_footer();
