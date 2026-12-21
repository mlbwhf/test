# @enrollclass/embed

Put your [EnrollClass](https://enrollclass.com) class schedule, calendar and registration on your own website.
Visitors pick a date, register and pay without leaving your page.

- typed functions for any JavaScript or TypeScript site
- React components
- custom elements for Vue, Svelte, Angular, Astro and plain HTML
- English, French and Spanish

The widgets are loaded from EnrollClass when first used, so your site always shows the current version.
You need an EnrollClass account and your organization ID (`org_…`), shown in the dashboard under **Courses**.

```sh
npm install @enrollclass/embed
```

## React

```tsx
import { EnrollClassSchedule, EnrollClassRegistration } from "@enrollclass/embed/react";

// Every class you run, as a list and calendar with registration
<EnrollClassSchedule org="org_123" />

// One course, in French, with your colours
<EnrollClassSchedule org="org_123" course="leading-safe" lang="fr" ink="#0b1320" accent="#16a34a" />

// Only the registration form of one course
<EnrollClassRegistration org="org_123" course="leading-safe" />
```

The components render an empty `<div>` on the server and mount in the browser, so they work with Next.js, Remix
and Astro. In the Next.js app router, use them from a client component (`"use client"`).

## Vue, Svelte, Angular, Astro, plain HTML

```js
import "@enrollclass/embed/elements";
```

```html
<enrollclass-schedule org="org_123"></enrollclass-schedule>
<enrollclass-schedule org="org_123" course="leading-safe" lang="es" sidebar="off"></enrollclass-schedule>
<enrollclass-registration org="org_123" course="leading-safe"></enrollclass-registration>
```

Vue: tell the compiler these are custom elements (`isCustomElement: (tag) => tag.startsWith("enrollclass-")`).
Angular: add `CUSTOM_ELEMENTS_SCHEMA` to the component. A failed load fires an `enrollclass-error` event.

## Any JavaScript

```ts
import { mountSchedule, mountRegistration, embedUrl } from "@enrollclass/embed";

const schedule = mountSchedule(document.querySelector("#classes")!, { org: "org_123" });
await schedule.ready;   // first content is on the page
schedule.destroy();     // remove it again

mountRegistration(el, { org: "org_123", course: "leading-safe", event: "evt_456" });

embedUrl({ org: "org_123", lang: "fr" }); // address of the schedule as a page, for an iframe or a link
```

## Options

| Option     | Schedule | Registration | Meaning |
| ---------- | :------: | :----------: | ------- |
| `org`      | required | required | Your organization ID. |
| `course`   | optional | required | Course address, e.g. `leading-safe`. Without it the schedule shows every course. |
| `event`    |          | optional | Show a single date (`evt_…`). |
| `lang`     | optional | optional | `"en"`, `"fr"` or `"es"`. Default: the page's `<html lang>`, else English. |
| `currency` | optional | optional | Currency to show first, e.g. `"CAD"`. |
| `title`    | optional |          | Heading above the list. |
| `ink`      | optional |          | Colour of buttons and dark text. |
| `accent`   | optional |          | Highlight colour. |
| `sidebar`  | optional |          | `false` (elements: `sidebar="off"`) hides the next-date card. |

The widgets take your page's font. Course, date and ticket names are shown as you wrote them in EnrollClass.

## Content Security Policy

If your site sets one, allow `https://api.enrollclass.com` for `script-src` and `connect-src`, and Stripe
(`https://js.stripe.com`, `https://*.stripe.com`) for card payments.
