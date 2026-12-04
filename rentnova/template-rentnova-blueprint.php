<?php
/**
 * Template Name: RentNova Blueprint
 *
 * Drop-in landing-page template for any existing WordPress theme.
 * Self-contained: all CSS and JS are scoped under `.rnbp` and printed
 * inline, so it does NOT depend on your active theme's styles and will
 * not leak styles into the rest of your site.
 *
 * HOW TO USE
 * 1. Copy this file into your active theme (or child theme) folder,
 *    e.g. wp-content/themes/<your-theme>/template-rentnova-blueprint.php
 * 2. WordPress admin → Pages → Add New.
 * 3. In Page Attributes → Template, choose "RentNova Blueprint".
 * 4. Publish. The page renders inside your existing header/footer.
 *
 * Edit copy/images directly in the markup below, or wire them to ACF /
 * page meta if you prefer. Swap the two stay image URLs for your own.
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

get_header();

// Load the design fonts (safe to enqueue inline here for a single page).
?>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@500;600;700;800;900&family=Hanken+Grotesk:wght@400;500;600;700;800&family=IBM+Plex+Mono:wght@400;500&display=swap" rel="stylesheet">

<style>
/* ===== RentNova Blueprint — scoped drop-in styles ===== */
.rnbp{
  /* full-bleed: break out of theme content containers */
  width:100vw; position:relative; left:50%; right:50%;
  margin-left:-50vw; margin-right:-50vw;
  --rn-ink:#16241b; --rn-ink2:#1a1a17; --rn-paper:#f1efe8; --rn-paper2:#e9e5da;
  --rn-terra:#c45e35; --rn-sand:#e0a583; --rn-muted:#5a574c; --rn-line:#d8d3c5;
  --rn-line-dk:#2f4537; --rn-mint:#8ba090; --rn-pad:56px; --rn-max:1320px;
  font-family:'Hanken Grotesk',system-ui,-apple-system,sans-serif;
  color:var(--rn-ink2); background:var(--rn-paper); line-height:1.5;
  -webkit-font-smoothing:antialiased; box-sizing:border-box; overflow:hidden;
}
.rnbp *,.rnbp *::before,.rnbp *::after{ box-sizing:border-box; }
.rnbp img{ max-width:100%; height:auto; display:block; }
.rnbp h1,.rnbp h2,.rnbp h3{ margin:0; }
.rnbp a{ color:inherit; text-decoration:none; }
.rnbp__in{ max-width:var(--rn-max); margin:0 auto; }
.rnbp__sec{ max-width:var(--rn-max); margin:0 auto; padding:64px var(--rn-pad); }
.rnbp__eyebrow{ font-family:'IBM Plex Mono',monospace; font-size:12px; letter-spacing:.16em; color:var(--rn-terra); text-transform:uppercase; }
.rnbp__btn{ display:inline-block; font-size:15px; font-weight:700; padding:14px 24px; border-radius:4px; cursor:pointer; border:none; transition:transform .15s ease,filter .15s ease; }
.rnbp__btn:hover{ transform:translateY(-1px); filter:brightness(1.05); }
.rnbp__btn--terra{ background:var(--rn-terra); color:#fff; }
.rnbp__btn--dark{ background:var(--rn-ink2); color:#fff; }
.rnbp__btn--ghost{ border:1.5px solid #4a5e4f; color:var(--rn-paper); }
.rnbp__h2{ font-family:'Archivo',sans-serif; font-weight:800; letter-spacing:-.03em; }

/* hero */
.rnbp__hero{ background:var(--rn-ink); color:var(--rn-paper); padding:56px var(--rn-pad) 64px; }
.rnbp__hgrid{ display:grid; grid-template-columns:430px 1fr; gap:52px; align-items:center; max-width:var(--rn-max); margin:0 auto; }
.rnbp__hero h1{ font-family:'Archivo',sans-serif; font-size:74px; font-weight:900; line-height:.9; letter-spacing:-.04em; margin:22px 0; }
.rnbp__hero h1 em{ color:var(--rn-sand); font-style:normal; }
.rnbp__lead{ font-size:18px; line-height:1.55; color:#c8d2c8; margin:0 0 28px; max-width:400px; }
.rnbp__actions{ display:flex; gap:12px; flex-wrap:wrap; }
.rnbp__stats{ display:flex; margin:50px auto 0; max-width:var(--rn-max); border-top:1px solid var(--rn-line-dk); }
.rnbp__stat{ flex:1; padding:24px 20px 0; border-right:1px solid var(--rn-line-dk); }
.rnbp__stat:last-child{ border-right:none; }
.rnbp__stat b{ font-family:'Archivo',sans-serif; font-size:34px; font-weight:800; display:block; }
.rnbp__stat span{ font-size:13px; color:var(--rn-mint); margin-top:4px; display:block; }

/* blueprint figure */
.rnbp__bp{ position:relative; border:1px solid #34493b; background:#13201a;
  background-image:linear-gradient(rgba(234,229,214,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(234,229,214,.055) 1px,transparent 1px);
  background-size:34px 34px; border-radius:4px; padding:8px; overflow:hidden; }
.rnbp__corner{ position:absolute; width:16px; height:16px; }
.rnbp__corner--tl{ top:8px; left:8px; border-left:1px solid #6f8475; border-top:1px solid #6f8475; }
.rnbp__corner--tr{ top:8px; right:8px; border-right:1px solid #6f8475; border-top:1px solid #6f8475; }
.rnbp__corner--bl{ bottom:8px; left:8px; border-left:1px solid #6f8475; border-bottom:1px solid #6f8475; }
.rnbp__corner--br{ bottom:8px; right:8px; border-right:1px solid #6f8475; border-bottom:1px solid #6f8475; }
.rnbp__bp svg{ width:100%; height:auto; display:block; }
.rnbp__tag{ position:absolute; top:20px; left:20px; font-family:'IBM Plex Mono',monospace; font-size:11px; letter-spacing:.1em; color:var(--rn-sand); text-transform:uppercase; white-space:nowrap; animation:rnbpFloat 4s ease-in-out infinite; }

@keyframes rnbpDraw{ to{ stroke-dashoffset:0; } }
@keyframes rnbpUp{ from{ opacity:0; transform:translateY(10px);} to{ opacity:1; transform:translateY(0);} }
@keyframes rnbpIn{ from{ opacity:0;} to{ opacity:1;} }
@keyframes rnbpScan{ 0%{ transform:translateY(0); opacity:0;} 8%{ opacity:.55;} 70%{ opacity:.55;} 100%{ transform:translateY(560px); opacity:0;} }
@keyframes rnbpFloat{ 0%,100%{ transform:translateY(0);} 50%{ transform:translateY(-4px);} }
@media (prefers-reduced-motion:reduce){
  .rnbp__bp svg *{ animation:none!important; stroke-dashoffset:0!important; opacity:1!important; transform:none!important; }
  .rnbp__tag{ animation:none!important; }
}

/* section heads */
.rnbp__head{ display:flex; justify-content:space-between; align-items:flex-end; margin-bottom:36px; gap:24px; }
.rnbp__head .rnbp__h2{ font-size:46px; line-height:1; }
.rnbp__note{ font-size:15px; color:var(--rn-muted); max-width:280px; text-align:right; margin:0; }

/* tracks */
.rnbp__tracks{ display:grid; grid-template-columns:repeat(3,1fr); border:1px solid var(--rn-line); }
.rnbp__track{ padding:32px; border-right:1px solid var(--rn-line); }
.rnbp__track:last-child{ border-right:none; }
.rnbp__track--alt{ background:var(--rn-paper2); }
.rnbp__track-no{ font-family:'Archivo',sans-serif; font-size:15px; font-weight:800; color:var(--rn-terra); margin-bottom:18px; }
.rnbp__track h3{ font-size:23px; font-weight:800; margin-bottom:12px; letter-spacing:-.01em; }
.rnbp__track p{ font-size:15px; line-height:1.55; color:var(--rn-muted); margin:0; }

/* pipeline */
.rnbp__pipehead{ display:flex; align-items:baseline; gap:16px; margin-bottom:28px; flex-wrap:wrap; }
.rnbp__pipehead .rnbp__h2{ font-size:38px; }
.rnbp__pipehead span{ font-size:14px; color:var(--rn-muted); }
.rnbp__pipe{ display:grid; grid-template-columns:repeat(6,1fr); gap:12px; }
.rnbp__step{ color:var(--rn-paper); padding:20px 18px; border-radius:6px; }
.rnbp__step b{ font-size:16px; font-weight:700; display:block; }
.rnbp__step i{ font-family:'IBM Plex Mono',monospace; font-style:normal; font-size:12px; color:var(--rn-sand); margin-bottom:24px; display:block; }
.rnbp__step--1{ background:#16241b; } .rnbp__step--2{ background:#1f3326; } .rnbp__step--3{ background:#284230; }
.rnbp__step--4{ background:#31503b; } .rnbp__step--5{ background:#3a5e45; } .rnbp__step--6{ background:var(--rn-terra); }
.rnbp__step--6 i{ color:#f7d9c8; }

/* revenue */
.rnbp__rev{ max-width:calc(var(--rn-max) - var(--rn-pad)*2); margin:0 auto; background:var(--rn-ink2); color:var(--rn-paper); border-radius:10px; padding:48px; display:grid; grid-template-columns:1.3fr 1fr; gap:40px; align-items:center; }
.rnbp__rev .rnbp__h2{ font-size:40px; line-height:1.02; }
.rnbp__rev .rnbp__h2 em{ color:var(--rn-sand); font-style:normal; }
.rnbp__rev p{ font-size:16px; line-height:1.6; color:#c7c3b6; margin:0; }

/* cta + footer band */
.rnbp__cta{ background:var(--rn-terra); color:#fff; padding:64px var(--rn-pad); text-align:center; }
.rnbp__cta .rnbp__h2{ font-size:48px; font-weight:900; letter-spacing:-.035em; line-height:.98; margin-bottom:14px; }
.rnbp__cta p{ font-size:17px; line-height:1.5; opacity:.92; max-width:560px; margin:0 auto 28px; }

@media (max-width:1100px){
  .rnbp__hgrid{ grid-template-columns:1fr; gap:36px; }
  .rnbp__hero h1{ font-size:60px; }
}
@media (max-width:860px){
  .rnbp{ --rn-pad:28px; }
  .rnbp__hero h1{ font-size:48px; }
  .rnbp__stats{ flex-wrap:wrap; }
  .rnbp__stat{ flex:1 0 50%; border-bottom:1px solid var(--rn-line-dk); }
  .rnbp__tracks{ grid-template-columns:1fr; }
  .rnbp__track{ border-right:none; border-bottom:1px solid var(--rn-line); }
  .rnbp__pipe{ grid-template-columns:repeat(2,1fr); }
  .rnbp__rev{ grid-template-columns:1fr; gap:20px; padding:32px; }
  .rnbp__rev .rnbp__h2{ font-size:30px; }
  .rnbp__head{ flex-direction:column; align-items:flex-start; }
  .rnbp__note{ text-align:left; }
  .rnbp__head .rnbp__h2{ font-size:34px; }
  .rnbp__cta .rnbp__h2{ font-size:34px; }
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

	<!-- HERO -->
	<section class="rnbp__hero">
		<div class="rnbp__hgrid">
			<div>
				<div class="rnbp__eyebrow">Turn your residence into income</div>
				<h1>Make your<br>home <em>pay.</em></h1>
				<p class="rnbp__lead">One home into two or three legal income units. We design, build, furnish, list and run them — one team, one contract, monthly statements.</p>
				<div class="rnbp__actions">
					<a class="rnbp__btn rnbp__btn--terra" href="#rnbp-contact">Make your home pay →</a>
					<a class="rnbp__btn rnbp__btn--ghost" href="#rnbp-stays">Browse stays</a>
				</div>
			</div>

			<!-- ANIMATED BLUEPRINT -->
			<div class="rnbp__bp">
				<span class="rnbp__corner rnbp__corner--tl"></span>
				<span class="rnbp__corner rnbp__corner--tr"></span>
				<span class="rnbp__corner rnbp__corner--bl"></span>
				<span class="rnbp__corner rnbp__corner--br"></span>
				<svg viewBox="0 0 1200 730" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Architectural section: one lot converted into three legal units — basement suite, main residence, detached garden suite.">
					<defs>
						<marker id="rnbpArr" markerWidth="9" markerHeight="9" refX="4.5" refY="4.5" orient="auto"><path d="M1,1 L8,4.5 L1,8" fill="none" stroke="#cdd6cc" stroke-width="1"/></marker>
						<pattern id="rnbpHb" width="9" height="9" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="0" y2="9" stroke="#eae5d6" stroke-width="1" stroke-opacity="0.30"/></pattern>
						<pattern id="rnbpHm" width="11" height="11" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="0" y2="11" stroke="#eae5d6" stroke-width="1" stroke-opacity="0.16"/></pattern>
						<pattern id="rnbpHg" width="8" height="8" patternTransform="rotate(-45)" patternUnits="userSpaceOnUse"><line x1="0" y1="0" x2="0" y2="8" stroke="#e0a583" stroke-width="1" stroke-opacity="0.28"/></pattern>
						<pattern id="rnbpEarth" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M0,22 L22,0 M-4,4 L4,-4 M18,26 L26,18" stroke="#eae5d6" stroke-width="0.8" stroke-opacity="0.10"/></pattern>
					</defs>
					<rect x="180" y="520" width="760" height="150" fill="url(#rnbpEarth)" style="opacity:0;animation:rnbpIn 1s ease forwards 1.1s;"/>
					<rect x="260" y="520" width="360" height="120" fill="url(#rnbpHb)" style="opacity:0;animation:rnbpIn .8s ease forwards 1.15s;"/>
					<rect x="260" y="270" width="360" height="250" fill="url(#rnbpHm)" style="opacity:0;animation:rnbpIn .8s ease forwards 1.3s;"/>
					<path d="M690,520 L690,410 L775,360 L860,410 L860,520 Z" fill="url(#rnbpHg)" style="opacity:0;animation:rnbpIn .8s ease forwards 1.45s;"/>
					<g stroke="#eae5d6" fill="none" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
						<path d="M260,640 L260,270 L250,270 L440,150 L630,270 L620,270 L620,640 Z" style="stroke-dasharray:1500;stroke-dashoffset:1500;animation:rnbpDraw 1.7s ease forwards .05s;"/>
						<path d="M260,520 L620,520" style="stroke-dasharray:380;stroke-dashoffset:380;animation:rnbpDraw .7s ease forwards .9s;"/>
						<path d="M260,395 L620,395" style="stroke-dasharray:380;stroke-dashoffset:380;animation:rnbpDraw .7s ease forwards 1.0s;"/>
						<path d="M260,270 L620,270" style="stroke-dasharray:380;stroke-dashoffset:380;animation:rnbpDraw .7s ease forwards 1.1s;"/>
						<path d="M560,235 L560,200 L585,200 L585,250" style="stroke-dasharray:120;stroke-dashoffset:120;animation:rnbpDraw .6s ease forwards 1.5s;"/>
						<path d="M300,520 L300,460 L340,460 L340,520" stroke-width="1.6" style="stroke-dasharray:200;stroke-dashoffset:200;animation:rnbpDraw .6s ease forwards 1.7s;"/>
						<path d="M690,520 L690,410 L685,410 L775,360 L865,410 L860,410 L860,520 Z" style="stroke-dasharray:560;stroke-dashoffset:560;animation:rnbpDraw 1.1s ease forwards 1.2s;"/>
						<path d="M70,520 L1130,520" stroke-width="1.4" style="stroke-dasharray:1060;stroke-dashoffset:1060;animation:rnbpDraw 1.6s ease forwards .2s;"/>
					</g>
					<g stroke="#cdd6cc" fill="none" stroke-width="1.3" stroke-linejoin="round">
						<g style="opacity:0;animation:rnbpUp .5s ease forwards 1.7s;"><rect x="292" y="592" width="80" height="34" rx="2"/><line x1="292" y1="604" x2="372" y2="604"/><rect x="540" y="566" width="62" height="22" rx="2"/></g>
						<g style="opacity:0;animation:rnbpUp .5s ease forwards 1.85s;"><rect x="298" y="474" width="92" height="30" rx="3"/><line x1="298" y1="486" x2="390" y2="486"/><rect x="518" y="480" width="92" height="14" rx="2"/><circle cx="460" cy="490" r="13"/></g>
						<g style="opacity:0;animation:rnbpUp .5s ease forwards 2.0s;"><rect x="298" y="350" width="74" height="34" rx="2"/><line x1="298" y1="362" x2="372" y2="362"/><rect x="510" y="350" width="74" height="34" rx="2"/><line x1="510" y1="362" x2="584" y2="362"/></g>
						<g style="opacity:0;animation:rnbpUp .5s ease forwards 2.1s;"><rect x="706" y="478" width="58" height="28" rx="2"/><line x1="706" y1="489" x2="764" y2="489"/><circle cx="818" cy="490" r="10"/></g>
						<g style="opacity:0;animation:rnbpUp .5s ease forwards 2.2s;"><circle cx="440" cy="476" r="7"/><path d="M440,483 L440,512 M440,512 L432,520 M440,512 L448,520 M440,492 L431,503 M440,492 L449,503"/></g>
					</g>
					<g stroke="#7f9384" fill="none" stroke-width="1.2" style="opacity:0;animation:rnbpIn 1s ease forwards 2.0s;">
						<line x1="150" y1="520" x2="150" y2="476"/><circle cx="150" cy="460" r="26" stroke-dasharray="4 4"/>
						<line x1="1015" y1="520" x2="1015" y2="482"/><circle cx="1015" cy="466" r="23" stroke-dasharray="4 4"/>
					</g>
					<g stroke="#cdd6cc" fill="none" stroke-width="1" style="opacity:0;animation:rnbpUp .6s ease forwards 2.3s;">
						<line x1="206" y1="150" x2="206" y2="640" marker-start="url(#rnbpArr)" marker-end="url(#rnbpArr)"/>
						<line x1="206" y1="150" x2="250" y2="150" stroke-dasharray="3 3" stroke-opacity="0.5"/>
						<line x1="206" y1="640" x2="260" y2="640" stroke-dasharray="3 3" stroke-opacity="0.5"/>
						<line x1="260" y1="688" x2="620" y2="688" marker-start="url(#rnbpArr)" marker-end="url(#rnbpArr)"/>
						<line x1="260" y1="640" x2="260" y2="694" stroke-dasharray="3 3" stroke-opacity="0.5"/>
						<line x1="620" y1="640" x2="620" y2="694" stroke-dasharray="3 3" stroke-opacity="0.5"/>
						<line x1="690" y1="556" x2="860" y2="556" marker-start="url(#rnbpArr)" marker-end="url(#rnbpArr)" stroke-opacity="0.75"/>
					</g>
					<g fill="#cdd6cc" font-family="IBM Plex Mono, monospace" style="opacity:0;animation:rnbpUp .6s ease forwards 2.45s;">
						<text x="196" y="400" font-size="15" text-anchor="middle" transform="rotate(-90 196 400)">9.0 m</text>
						<text x="440" y="709" font-size="15" text-anchor="middle">12.6 m</text>
						<text x="775" y="548" font-size="12" text-anchor="middle" fill="#e0a583">6.4 m</text>
					</g>
					<g stroke="#e0a583" fill="none" stroke-width="1.2" style="opacity:0;animation:rnbpUp .6s ease forwards 2.55s;">
						<path d="M520,455 L880,455"/><circle cx="520" cy="455" r="3.5" fill="#e0a583" stroke="none"/>
						<path d="M540,585 L760,585 L880,610"/><circle cx="540" cy="585" r="3.5" fill="#e0a583" stroke="none"/>
						<path d="M820,440 L820,300 L880,300"/><circle cx="820" cy="440" r="3.5" fill="#e0a583" stroke="none"/>
					</g>
					<g font-family="IBM Plex Mono, monospace" style="opacity:0;animation:rnbpUp .6s ease forwards 2.7s;">
						<text x="892" y="450" font-size="20" font-weight="500" fill="#e0a583">02</text>
						<text x="924" y="445" font-size="14" fill="#f1efe8" letter-spacing="0.06em">MAIN RESIDENCE</text>
						<text x="924" y="463" font-size="11.5" fill="#9fb0a3">4 BR · owner-occupied or leased</text>
						<text x="892" y="606" font-size="20" font-weight="500" fill="#e0a583">01</text>
						<text x="924" y="601" font-size="14" fill="#f1efe8" letter-spacing="0.06em">LEGAL BASEMENT SUITE</text>
						<text x="924" y="619" font-size="11.5" fill="#9fb0a3">1 BR · separate entrance</text>
						<text x="892" y="296" font-size="20" font-weight="500" fill="#e0a583">03</text>
						<text x="924" y="291" font-size="14" fill="#f1efe8" letter-spacing="0.06em">GARDEN SUITE</text>
						<text x="924" y="309" font-size="11.5" fill="#9fb0a3">1 BR · detached · short-stay</text>
					</g>
					<g style="opacity:0;animation:rnbpIn .8s ease forwards 1.0s;">
						<circle cx="1095" cy="120" r="26" fill="none" stroke="#6f8475" stroke-width="1"/>
						<path d="M1095,100 L1101,122 L1095,116 L1089,122 Z" fill="#e0a583" stroke="none"/>
						<text x="1095" y="150" font-size="11" fill="#9fb0a3" text-anchor="middle" font-family="IBM Plex Mono, monospace">N</text>
					</g>
					<g style="opacity:0;animation:rnbpIn .8s ease forwards 2.8s;" font-family="IBM Plex Mono, monospace">
						<rect x="906" y="630" width="270" height="74" fill="none" stroke="#4a5e4f" stroke-width="1"/>
						<line x1="906" y1="654" x2="1176" y2="654" stroke="#4a5e4f" stroke-width="1"/>
						<line x1="1041" y1="654" x2="1041" y2="704" stroke="#4a5e4f" stroke-width="1"/>
						<text x="918" y="648" font-size="13" fill="#f1efe8" font-weight="500" letter-spacing="0.08em">RENTNOVA — SECTION A–A</text>
						<text x="918" y="674" font-size="10.5" fill="#9fb0a3">PROJECT</text>
						<text x="918" y="692" font-size="12" fill="#e0a583">RN·MISS·01</text>
						<text x="1053" y="674" font-size="10.5" fill="#9fb0a3">SCALE</text>
						<text x="1053" y="692" font-size="12" fill="#f1efe8">1 : 100</text>
					</g>
					<g style="animation:rnbpScan 5s ease-in-out infinite 2.6s;">
						<line x1="240" y1="150" x2="900" y2="150" stroke="#e0a583" stroke-width="1.5" stroke-opacity="0.6"/>
					</g>
				</svg>
				<div class="rnbp__tag">● 3 units · 1 lot</div>
			</div>
		</div>

		<div class="rnbp__stats">
			<div class="rnbp__stat"><b>3 units</b><span>from one lot</span></div>
			<div class="rnbp__stat"><b>1 team</b><span>design → manage</span></div>
			<div class="rnbp__stat"><b>$0</b><span>feasibility call</span></div>
			<div class="rnbp__stat"><b>Rev-share</b><span>paid when you are</span></div>
		</div>
	</section>

	<!-- THREE TRACKS -->
	<section class="rnbp__sec">
		<div class="rnbp__head">
			<h2 class="rnbp__h2">Three tracks,<br>one address.</h2>
			<p class="rnbp__note">Build it. Run it. Or just come stay in it. Pick your starting line.</p>
		</div>
		<div class="rnbp__tracks">
			<div class="rnbp__track">
				<div class="rnbp__track-no">01 — CONVERT</div>
				<h3>Turn your home into units</h3>
				<p>Add a legal basement suite, garden suite, or multiplex conversion. Feasibility, design, permits, construction.</p>
			</div>
			<div class="rnbp__track rnbp__track--alt">
				<div class="rnbp__track-no">02 — MANAGE</div>
				<h3>Furnish, list &amp; run it</h3>
				<p>Furniture, styling, the small touches, and full short-rental management — Airbnb &amp; direct, on a revenue-share with monthly statements.</p>
			</div>
			<div class="rnbp__track">
				<div class="rnbp__track-no">03 — STAY</div>
				<h3>Book a stay, direct</h3>
				<p>The same homes we design and run, bookable direct — skip the platform fees. Real hosts, real keys, coffee in the cupboard.</p>
			</div>
		</div>
	</section>

	<!-- PIPELINE -->
	<section class="rnbp__sec">
		<div class="rnbp__pipehead">
			<h2 class="rnbp__h2">One contract. Every step.</h2>
			<span>Builders hand you keys. We keep going.</span>
		</div>
		<div class="rnbp__pipe">
			<div class="rnbp__step rnbp__step--1"><i>01</i><b>Feasibility</b></div>
			<div class="rnbp__step rnbp__step--2"><i>02</i><b>Design</b></div>
			<div class="rnbp__step rnbp__step--3"><i>03</i><b>Build</b></div>
			<div class="rnbp__step rnbp__step--4"><i>04</i><b>Furnish</b></div>
			<div class="rnbp__step rnbp__step--5"><i>05</i><b>List</b></div>
			<div class="rnbp__step rnbp__step--6"><i>06</i><b>Manage</b></div>
		</div>
	</section>

	<!-- REVENUE SHARE -->
	<section class="rnbp__rev">
		<h2 class="rnbp__h2">You own the asset.<br>We run the income.<br><em>We split the upside.</em></h2>
		<p>No flat invoice that ignores how the unit performs. We work on a revenue-share — paid when you're paid — and send a clean monthly statement either way.</p>
	</section>

	<!-- LISTINGS CAROUSEL (edit listings in $rn_stays at the top of this file) -->
	<section class="rn-staysrot" id="rnbp-stays" aria-roledescription="carousel" aria-label="Homes ready to book" data-interval="6000">
		<div class="rn-staysrot__head">
			<h2 class="rn-staysrot__title">The homes we built, available to book.</h2>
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

	<!-- CTA -->
	<section class="rnbp__cta" id="rnbp-contact">
		<h2 class="rnbp__h2">A free 30-minute<br>feasibility call.</h2>
		<p>Tell us your address and your goals. We'll tell you what your lot allows, what it could generate, and what it would cost — real numbers, not ranges.</p>
		<a class="rnbp__btn rnbp__btn--dark" href="<?php echo esc_url( home_url( '/contact/' ) ); ?>">Contact us →</a>
	</section>

</div>

<script>
( function () {
	var bp = document.querySelector( '.rnbp__bp svg' );
	if ( bp && 'IntersectionObserver' in window && ! window.matchMedia( '(prefers-reduced-motion: reduce)' ).matches ) {
		var replay = function ( el ) {
			el.querySelectorAll( '[style*="animation"]' ).forEach( function ( node ) {
				var a = node.style.animation;
				node.style.animation = 'none';
				void node.offsetWidth;
				node.style.animation = a;
			} );
		};
		var io = new IntersectionObserver( function ( entries ) {
			entries.forEach( function ( e ) { if ( e.isIntersecting ) { replay( bp ); } } );
		}, { threshold: 0.35 } );
		io.observe( bp );
	}
} )();
</script>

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
