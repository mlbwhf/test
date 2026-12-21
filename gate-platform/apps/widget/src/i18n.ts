// Languages for the widgets' own text. English is the source: every visible string is written in
// English where it is used and looked up here, so a string without a translation stays English.
// The language comes from the host page (`data-gate-lang`, else its <html lang>), never from the
// visitor's browser: a widget should read like the page around it.
//
// Not translated: course and ticket names (the organizer's own words) and messages that come
// back from the API.

export type Lang = "en" | "fr" | "es";
export type Vars = Record<string, string | number>;
/** Looks up `text` (English, with `{name}` placeholders) and fills the placeholders. */
export type Tr = (text: string, vars?: Vars) => string;
/** English text -> [French, Spanish]. */
export type Strings = Readonly<Record<string, readonly [fr: string, es: string]>>;

const fill = (text: string, vars?: Vars): string =>
  vars ? text.replace(/\{(\w+)\}/g, (whole, key: string) => (key in vars ? String(vars[key]) : whole)) : text;

/** English: the text as written. */
export const english: Tr = fill;

/** "fr-CA" -> "fr". An explicit choice wins over the page's own language; anything else is English. */
export function pickLang(explicit?: string | null, doc?: Document): Lang {
  const raw = (explicit?.trim() || doc?.documentElement?.lang || "").trim().toLowerCase();
  const code = raw.split(/[-_]/)[0];
  return code === "fr" || code === "es" ? code : "en";
}

export function translator(lang: Lang, ...sets: Strings[]): Tr {
  if (lang === "en") return fill;
  const at = lang === "fr" ? 0 : 1;
  return (text, vars) => {
    for (const set of sets) {
      if (Object.prototype.hasOwnProperty.call(set, text)) return fill(set[text]![at], vars);
    }
    return fill(text, vars);
  };
}

/**
 * Locale for dates and money in a translated widget: the visitor's own variant of the language
 * when they have one ("fr-CA"), else the plain language. English keeps each widget's default.
 */
export function localeFor(lang: Lang): string | undefined {
  if (lang === "en") return undefined;
  const own = typeof navigator === "undefined" ? "" : navigator.language ?? "";
  return own.toLowerCase().split(/[-_]/)[0] === lang ? own : lang;
}

/** A sentence with elements inside it: "{terms}" in `text` is replaced by `parts.terms`. */
export function rich(text: string, parts: Record<string, Node>): (Node | string)[] {
  return text.split(/(\{\w+\})/).filter(Boolean).map((piece) => {
    const key = /^\{(\w+)\}$/.exec(piece)?.[1];
    return key && parts[key] ? parts[key]! : piece;
  });
}

/** Text of the registration widget and of the labels shared with the schedule. */
export const STRINGS: Strings = {
  // Formats and seat labels
  "Live virtual": ["En ligne, en direct", "Virtual en vivo"],
  "In person": ["En présentiel", "Presencial"],
  "Hybrid": ["Hybride", "Híbrido"],
  "Self-paced": ["À votre rythme", "A tu ritmo"],
  "Sold out": ["Complet", "Agotado"],
  "1 left": ["1 place restante", "Queda 1"],
  "{n} left": ["{n} places restantes", "Quedan {n}"],
  "Schedule to be announced": ["Horaire à venir", "Horario por anunciar"],
  "1 session": ["1 séance", "1 sesión"],
  "{n} sessions": ["{n} séances", "{n} sesiones"],
  "Free": ["Gratuit", "Gratis"],
  "Early bird until {date}": ["Tarif réduit jusqu'au {date}", "Precio anticipado hasta el {date}"],

  // Loading and errors
  "Loading…": ["Chargement…", "Cargando…"],
  "Loading schedule…": ["Chargement des dates…", "Cargando fechas…"],
  "Something went wrong.": ["Une erreur s'est produite.", "Algo salió mal."],
  "Try again": ["Réessayer", "Reintentar"],
  "Course schedule": ["Dates de la formation", "Fechas del curso"],
  "1-day course": ["Formation d'une journée", "Curso de 1 día"],
  "{n}-day course": ["Formation de {n} jours", "Curso de {n} días"],

  // Schedule of one course
  "Claiming your waitlist seat": ["Votre place sur la liste d'attente", "Tu plaza de la lista de espera"],
  "Your seat is held for you. Pick the cohort you were offered and register below.": [
    "Votre place vous est réservée. Choisissez la date qui vous a été proposée et inscrivez-vous ci-dessous.",
    "Tu plaza está reservada. Elige la fecha que se te ofreció e inscríbete abajo.",
  ],
  "Currency": ["Devise", "Moneda"],
  "Converted from {base} at the rate of {date}; you are charged in {currency}.": [
    "Converti depuis {base} au taux du {date} ; vous êtes débité en {currency}.",
    "Convertido desde {base} al tipo de cambio del {date}; se te cobra en {currency}.",
  ],
  "Converted from {base}; you are charged in {currency}.": [
    "Converti depuis {base} ; vous êtes débité en {currency}.",
    "Convertido desde {base}; se te cobra en {currency}.",
  ],
  "No upcoming dates are scheduled yet.": ["Aucune date n'est prévue pour le moment.", "Aún no hay fechas programadas."],
  "Seat held for you": ["Place réservée pour vous", "Plaza reservada para ti"],
  "Not available in {currency}": ["Non disponible en {currency}", "No disponible en {currency}"],
  "Join waitlist": ["Rejoindre la liste d'attente", "Unirme a la lista de espera"],
  "Join waitlist for {ticket}, {event}": ["Rejoindre la liste d'attente pour {ticket}, {event}", "Unirse a la lista de espera de {ticket}, {event}"],
  "Register": ["S'inscrire", "Inscribirme"],
  "Register for {ticket}, {event}": ["S'inscrire à {ticket}, {event}", "Inscribirse en {ticket}, {event}"],

  // Waitlist
  "Enter a valid email address.": ["Saisissez une adresse e-mail valide.", "Introduce un correo electrónico válido."],
  "Joining the waitlist…": ["Inscription sur la liste d'attente…", "Uniéndote a la lista de espera…"],
  "Email": ["E-mail", "Correo electrónico"],
  "Name (optional)": ["Nom (facultatif)", "Nombre (opcional)"],
  "Company (optional)": ["Entreprise (facultatif)", "Empresa (opcional)"],
  "Seats": ["Places", "Plazas"],
  "Up to {n}": ["Jusqu'à {n}", "Hasta {n}"],
  "Back": ["Retour", "Volver"],
  "← Back to schedule": ["← Retour aux dates", "← Volver a las fechas"],
  "Back to schedule": ["Retour aux dates", "Volver a las fechas"],
  "By joining the waitlist you confirm you are 18 or older and agree to EnrollClass's {terms} and {privacy}.": [
    "En rejoignant la liste d'attente, vous confirmez avoir 18 ans ou plus et acceptez les {terms} et la {privacy} d'EnrollClass.",
    "Al unirte a la lista de espera confirmas que tienes 18 años o más y aceptas los {terms} y la {privacy} de EnrollClass.",
  ],
  "terms": ["conditions d'utilisation", "términos"],
  "privacy policy": ["politique de confidentialité", "política de privacidad"],
  "Join the waitlist · {event}": ["Liste d'attente · {event}", "Lista de espera · {event}"],
  "{dates} · {ticket} is sold out. We'll email you if a seat opens up.": [
    "{dates} · {ticket} est complet. Nous vous écrirons si une place se libère.",
    "{dates} · {ticket} está agotado. Te escribiremos si se libera una plaza.",
  ],
  "You're on the waitlist": ["Vous êtes sur la liste d'attente", "Estás en la lista de espera"],
  "You're #{n} on the waitlist. We'll email you when a seat opens; you'll have 24 hours to claim it.": [
    "Vous êtes n° {n} sur la liste d'attente. Nous vous écrirons dès qu'une place se libère ; vous aurez 24 heures pour la réserver.",
    "Eres el n.º {n} de la lista de espera. Te escribiremos cuando se libere una plaza; tendrás 24 horas para reservarla.",
  ],

  // Checkout
  "Continue to payment": ["Continuer vers le paiement", "Continuar al pago"],
  "Attendee": ["Participant", "Asistente"],
  "Attendee {n}": ["Participant {n}", "Asistente {n}"],
  "Same as buyer": ["Identique à l'acheteur", "Igual que el comprador"],
  "Flexible ticket": ["Billet flexible", "Entrada flexible"],
  " · full refund if you cancel up to 24 hours before the start. The upgrade itself isn't refunded.": [
    " · remboursement intégral si vous annulez jusqu'à 24 heures avant le début. Le supplément lui-même n'est pas remboursé.",
    " · reembolso completo si cancelas hasta 24 horas antes del inicio. El suplemento en sí no se reembolsa.",
  ],
  "I'm 18 or older and I agree to EnrollClass's {terms} and {privacy}.": [
    "J'ai 18 ans ou plus et j'accepte les {terms} et la {privacy} d'EnrollClass.",
    "Tengo 18 años o más y acepto los {terms} y la {privacy} de EnrollClass.",
  ],
  "Free seat × {n}": ["Place gratuite × {n}", "Plaza gratuita × {n}"],
  "No payment needed": ["Aucun paiement requis", "No se requiere pago"],
  "Service fee": ["Frais de service", "Cargo por servicio"],
  "Calculating price…": ["Calcul du prix…", "Calculando el precio…"],
  "Enter a valid email address for the buyer.": ["Saisissez une adresse e-mail valide pour l'acheteur.", "Introduce un correo electrónico válido para el comprador."],
  "Enter a valid email address for attendee {n}.": ["Saisissez une adresse e-mail valide pour le participant {n}.", "Introduce un correo electrónico válido para el asistente {n}."],
  "Tick the box to confirm you're 18 or older and agree to the terms.": [
    "Cochez la case pour confirmer que vous avez 18 ans ou plus et que vous acceptez les conditions.",
    "Marca la casilla para confirmar que tienes 18 años o más y que aceptas los términos.",
  ],
  "Creating your order…": ["Création de votre commande…", "Creando tu pedido…"],
  "Up to {n} per order": ["Jusqu'à {n} par commande", "Hasta {n} por pedido"],
  "Your email (receipt and confirmation)": ["Votre e-mail (reçu et confirmation)", "Tu correo electrónico (recibo y confirmación)"],
  "{price} per seat": ["{price} par place", "{price} por plaza"],
  "The browser check didn't load. If your registration is refused, reload the page and try again.": [
    "La vérification du navigateur ne s'est pas chargée. Si votre inscription est refusée, rechargez la page et réessayez.",
    "La verificación del navegador no se cargó. Si se rechaza tu inscripción, recarga la página e inténtalo de nuevo.",
  ],

  // Payment
  "Payment": ["Paiement", "Pago"],
  "Pay {total}": ["Payer {total}", "Pagar {total}"],
  "Loading secure payment form…": ["Chargement du formulaire de paiement sécurisé…", "Cargando el formulario de pago seguro…"],
  "Processing payment…": ["Traitement du paiement…", "Procesando el pago…"],
  "Payment was not completed.": ["Le paiement n'a pas abouti.", "El pago no se completó."],
  "Couldn't load the payment form. Please reload the page and try again.": [
    "Impossible de charger le formulaire de paiement. Rechargez la page et réessayez.",
    "No se pudo cargar el formulario de pago. Recarga la página e inténtalo de nuevo.",
  ],
  "Simulate payment (test mode)": ["Simuler le paiement (mode test)", "Simular el pago (modo de prueba)"],
  "Simulating payment…": ["Simulation du paiement…", "Simulando el pago…"],
  "Test mode: no payment key is configured, so no real card is charged.": [
    "Mode test : aucune clé de paiement n'est configurée, aucune carte réelle n'est débitée.",
    "Modo de prueba: no hay ninguna clave de pago configurada, así que no se cobra a ninguna tarjeta real.",
  ],
  "Payment not completed": ["Paiement non finalisé", "Pago no completado"],
  "The payment wasn't authorized, so no seats were reserved. You can try again or choose another way to pay.": [
    "Le paiement n'a pas été autorisé ; aucune place n'a été réservée. Vous pouvez réessayer ou choisir un autre moyen de paiement.",
    "El pago no se autorizó, así que no se reservó ninguna plaza. Puedes intentarlo de nuevo o elegir otra forma de pago.",
  ],
  "Confirming…": ["Confirmation…", "Confirmando…"],
  "Confirming your payment…": ["Confirmation de votre paiement…", "Confirmando tu pago…"],
  "Payment failed": ["Échec du paiement", "Pago fallido"],
  "The payment was declined or could not be completed. No seats were reserved.": [
    "Le paiement a été refusé ou n'a pas pu aboutir. Aucune place n'a été réservée.",
    "El pago fue rechazado o no se pudo completar. No se reservó ninguna plaza.",
  ],
  "Still confirming": ["Confirmation en cours", "Seguimos confirmando"],
  "We haven't received payment confirmation yet. Your order id is {id}; you'll get an email as soon as it's confirmed.": [
    "Nous n'avons pas encore reçu la confirmation du paiement. Votre numéro de commande est {id} ; vous recevrez un e-mail dès qu'elle sera confirmée.",
    "Aún no hemos recibido la confirmación del pago. Tu número de pedido es {id}; recibirás un correo en cuanto se confirme.",
  ],
  "Check again": ["Vérifier à nouveau", "Comprobar de nuevo"],

  // Success
  "Registration complete": ["Inscription terminée", "Inscripción completada"],
  "You're registered": ["Votre inscription est confirmée", "Tu inscripción está confirmada"],
  "Order ": ["Commande ", "Pedido "],
  "Seat {n}: ": ["Place {n} : ", "Plaza {n}: "],
  "Confirmation emails with calendar invites are on their way to each attendee.": [
    "Des e-mails de confirmation avec invitation d'agenda sont en route vers chaque participant.",
    "Los correos de confirmación con invitación de calendario van en camino a cada asistente.",
  ],
};
