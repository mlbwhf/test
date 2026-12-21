=== EnrollClass ===
Contributors: enrollclass
Tags: classes, calendar, registration, training, events
Requires at least: 6.0
Tested up to: 6.5
Requires PHP: 7.4
Stable tag: 1.0.0
License: GPLv2 or later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

Show your EnrollClass class schedule, calendar and registration on your WordPress site.

== Description ==

EnrollClass runs registration for classes and training. This plugin puts your live schedule on your own site:

* every class you run, or the dates of one course, as a list and a month calendar
* quick filters (this month, next month, weekend, weekday, course)
* times in each visitor's time zone
* registration and card payment right under the chosen date, without leaving your page
* English, French and Spanish, following your site's language

Add the "EnrollClass schedule" block, or use a shortcode:

* `[enrollclass]` shows every class
* `[enrollclass course="leading-safe"]` shows one course
* `[enrollclass title="Upcoming classes" sidebar="off" lang="fr"]` changes the heading, hides the next-date card, or sets the language
* `[enrollclass_register course="leading-safe"]` shows only the registration form of one course

You need an EnrollClass account. The schedule and the registration form are loaded from EnrollClass (api.enrollclass.com) in the visitor's browser, and card payments are handled by Stripe. See https://enrollclass.com/terms and https://enrollclass.com/privacy.

== Installation ==

1. In WordPress, open Plugins, Add New, Upload Plugin, and choose this zip file. Activate it.
2. Open Settings, EnrollClass, and paste your organization ID. You find it in your EnrollClass dashboard under Courses, in the code under "All classes on your website" (the value after data-gate-org=).
3. Add the "EnrollClass schedule" block to a page, or paste `[enrollclass]`.

== Frequently Asked Questions ==

= Does it work with page caching? =

Yes. The page only holds a placeholder; dates, prices and seats are loaded live on each visit.

= Which languages? =

English, French and Spanish. By default the widget follows your site's language. Course, date and ticket names stay as you wrote them in EnrollClass.

= Can I match my colours? =

Yes: set a button colour and a highlight colour in Settings, EnrollClass. The widget takes your theme's font.

== Changelog ==

= 1.0.0 =
* First release: schedule block, [enrollclass] and [enrollclass_register] shortcodes, settings page.
