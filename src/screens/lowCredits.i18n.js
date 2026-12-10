/**
 * lowCredits.i18n.js — goNutriTrack · LowCreditsPopup translations (v1)
 *
 * Only keys new to LowCreditsPopup (lowCredits.*). No global keys
 * (e.g. appName) — those live in the global i18n file.
 * The body and cost lines are templates: {n} is the remaining
 * balance, {cost} is the credits the action costs — the caller
 * fills them in (see LowCreditsPopup.jsx). Numbers are DATA.
 * "AI Credits" stays as a term in every language, and "credit"
 * stays untranslated too — the app already writes "1 AI credit"
 * in Greek (see mealPlan/fridgeScan credits lines). The body
 * lines are phrased to stay correct for any count (no
 * singular/plural agreement on {n}).
 */
export default {
  el: {
    'lowCredits.low.title': 'Τα AI credits σου τελειώνουν',
    'lowCredits.low.body': 'Υπόλοιπο: {n} AI credits.',
    'lowCredits.empty.title': 'Τα AI credits σου τελείωσαν',
    'lowCredits.empty.body': 'Δεν σου έχουν απομείνει AI credits.',
    'lowCredits.cost': 'Αυτή η ενέργεια κοστίζει {cost} credit.',
    'lowCredits.viewPackages': 'Δες τα πακέτα',
    'lowCredits.dismiss': 'Όχι τώρα',
    'lowCredits.close': 'Κλείσιμο',
  },
  en: {
    'lowCredits.low.title': 'Your AI credits are running low',
    'lowCredits.low.body': 'Remaining: {n} AI credits.',
    'lowCredits.empty.title': 'Your AI credits have run out',
    'lowCredits.empty.body': 'You have no AI credits left.',
    'lowCredits.cost': 'This action costs {cost} credit.',
    'lowCredits.viewPackages': 'See the packs',
    'lowCredits.dismiss': 'Not now',
    'lowCredits.close': 'Close',
  },
  de: {
    'lowCredits.low.title': 'Deine AI-Credits gehen zur Neige',
    'lowCredits.low.body': 'Restguthaben: {n} AI-Credits.',
    'lowCredits.empty.title': 'Deine AI-Credits sind aufgebraucht',
    'lowCredits.empty.body': 'Dir sind keine AI-Credits mehr geblieben.',
    'lowCredits.cost': 'Diese Aktion kostet {cost} Credit.',
    'lowCredits.viewPackages': 'Packs ansehen',
    'lowCredits.dismiss': 'Nicht jetzt',
    'lowCredits.close': 'Schließen',
  },
  fr: {
    'lowCredits.low.title': 'Tes crédits IA sont presque épuisés',
    'lowCredits.low.body': 'Solde restant : {n} crédits IA.',
    'lowCredits.empty.title': 'Tes crédits IA sont épuisés',
    'lowCredits.empty.body': 'Il ne te reste plus de crédits IA.',
    'lowCredits.cost': 'Cette action coûte {cost} crédit.',
    'lowCredits.viewPackages': 'Voir les packs',
    'lowCredits.dismiss': 'Pas maintenant',
    'lowCredits.close': 'Fermer',
  },
  es: {
    'lowCredits.low.title': 'Tus créditos de IA se están acabando',
    'lowCredits.low.body': 'Saldo restante: {n} créditos de IA.',
    'lowCredits.empty.title': 'Tus créditos de IA se han agotado',
    'lowCredits.empty.body': 'No te quedan créditos de IA.',
    'lowCredits.cost': 'Esta acción cuesta {cost} crédito.',
    'lowCredits.viewPackages': 'Ver los packs',
    'lowCredits.dismiss': 'Ahora no',
    'lowCredits.close': 'Cerrar',
  },
  ar: {
    'lowCredits.low.title': 'رصيدك من AI credits على وشك النفاد',
    'lowCredits.low.body': 'الرصيد المتبقي: {n} من AI credits.',
    'lowCredits.empty.title': 'انتهى رصيدك من AI credits',
    'lowCredits.empty.body': 'لم يتبقَّ لديك أي AI credits.',
    'lowCredits.cost': 'تكلّف هذه العملية {cost} credit.',
    'lowCredits.viewPackages': 'عرض الباقات',
    'lowCredits.dismiss': 'ليس الآن',
    'lowCredits.close': 'إغلاق',
  },
}
