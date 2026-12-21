// Text only the schedule widget shows (list, filters, calendar). The registration widget's text,
// and the labels both share, are in i18n.ts; kept apart so gate-widget.js does not carry these.

import type { Strings } from "./i18n.js";

export const SCHEDULE_STRINGS: Strings = {
  "The schedule could not be loaded.": ["Impossible de charger les dates.", "No se pudieron cargar las fechas."],
  "Schedules": ["Prochaines dates", "Próximas fechas"],
  "Course": ["Formation", "Curso"],
  "All courses": ["Toutes les formations", "Todos los cursos"],
  "View": ["Affichage", "Vista"],
  "▤ List": ["▤ Liste", "▤ Lista"],
  "▦ Calendar": ["▦ Calendrier", "▦ Calendario"],
  "{n} Result": ["{n} résultat", "{n} resultado"],
  "{n} Results": ["{n} résultats", "{n} resultados"],

  // Filters
  "This Month": ["Ce mois-ci", "Este mes"],
  "Next Month": ["Mois prochain", "Próximo mes"],
  "Weekend": ["Week-end", "Fin de semana"],
  "Weekday": ["En semaine", "Entre semana"],
  "Month": ["Mois", "Mes"],
  "▦ Month": ["▦ Mois", "▦ Mes"],
  "Reset": ["Réinitialiser", "Restablecer"],
  "No dates match. Try another filter.": ["Aucune date ne correspond. Essayez un autre filtre.", "Ninguna fecha coincide. Prueba otro filtro."],
  "New dates are being scheduled. Check back soon.": ["De nouvelles dates sont en préparation. Revenez bientôt.", "Se están programando nuevas fechas. Vuelve pronto."],
  "Show 1 more date": ["Afficher 1 date de plus", "Mostrar 1 fecha más"],
  "Show {n} more dates": ["Afficher {n} dates de plus", "Mostrar {n} fechas más"],
  "Showing {shown} of {total}": ["{shown} sur {total} affichées", "Mostrando {shown} de {total}"],

  // A date
  "☀ Morning": ["☀ Matin", "☀ Mañana"],
  "◐ Afternoon": ["◐ Après-midi", "◐ Tarde"],
  "☾ Evening": ["☾ Soir", "☾ Noche"],
  "{time} · your time": ["{time} · votre heure", "{time} · tu hora"],
  "Weekend Batch": ["Session de week-end", "Grupo de fin de semana"],
  "Weekday Batch": ["Session en semaine", "Grupo entre semana"],
  "1 day": ["1 jour", "1 día"],
  "{n} days": ["{n} jours", "{n} días"],
  "Date details ↗": ["Détails de la date ↗", "Detalles de la fecha ↗"],
  "Fewer seats": ["Moins de places", "Menos plazas"],
  "More seats": ["Plus de places", "Más plazas"],
  "per seat · {currency}": ["par place · {currency}", "por plaza · {currency}"],
  "1 seat left": ["1 place restante", "1 plaza disponible"],
  "{n} seats left": ["{n} places restantes", "{n} plazas disponibles"],
  "waitlist open": ["liste d'attente ouverte", "lista de espera abierta"],
  "⏳ Filling Fast": ["⏳ Bientôt complet", "⏳ Últimas plazas"],
  "Enroll Now": ["S'inscrire", "Inscribirme"],
  "Join Waitlist": ["Liste d'attente", "Lista de espera"],

  // Side card
  "Fast Filling Schedule": ["Bientôt complet", "Últimas plazas"],
  "Next Available Date": ["Prochaine date disponible", "Próxima fecha disponible"],
  "View all Schedules ›": ["Voir toutes les dates ›", "Ver todas las fechas ›"],

  // Calendar
  "{n} classes": ["{n} cours", "{n} clases"],
  "{n} classes on {date}": ["{n} cours le {date}", "{n} clases el {date}"],
  "Full": ["Complet", "Completo"],
  "Class": ["Cours", "Clase"],
  "{label}, register": ["{label}, s'inscrire", "{label}, inscribirse"],
  "Previous month": ["Mois précédent", "Mes anterior"],
  "Next month": ["Mois suivant", "Mes siguiente"],
  "Highlighted days have a class. Pick one to register.": [
    "Les jours en surbrillance ont un cours. Choisissez-en un pour vous inscrire.",
    "Los días resaltados tienen clase. Elige uno para inscribirte.",
  ],
  "Close registration": ["Fermer l'inscription", "Cerrar la inscripción"],
  "Registration": ["Inscription", "Inscripción"],
};
