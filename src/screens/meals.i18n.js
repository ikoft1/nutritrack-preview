/**
 * meals.i18n.js — goNutriTrack · MealsList translations (v1)
 *
 * Only keys new to MealsList (meals.*). No global keys
 * (e.g. appName) — those live in the global i18n file.
 * Meal names, times, kcal and protein grams are DATA (slot
 * table + slotNames) — not translated here. The day totals
 * (2.030/2.370 kcal, 96/144g protein) are interpolated as
 * numbers into the translated summary strings.
 */
export default {
  el: {
    'meals.header.title': 'Γεύματα',
    'meals.summary.calories': 'Θερμίδες',
    'meals.summary.protein': 'Πρωτεΐνη',
    'meals.summary.caloriesValue': '{eaten} από {goal} kcal',
    'meals.rows.planned': 'Προγραμματισμένο · {time}',
    'meals.rows.proteinMeta': '{protein}g πρωτεΐνη · {time}',
    'meals.nav.home': 'Αρχική',
    'meals.nav.stats': 'Στατιστικά',
    'meals.nav.profile': 'Προφίλ',
    'meals.nav.addMeal': 'Προσθήκη γεύματος',
    'meals.nav.ariaLabel': 'Κύρια πλοήγηση',
  },
  en: {
    'meals.header.title': 'Meals',
    'meals.summary.calories': 'Calories',
    'meals.summary.protein': 'Protein',
    'meals.summary.caloriesValue': '{eaten} of {goal} kcal',
    'meals.rows.planned': 'Planned · {time}',
    'meals.rows.proteinMeta': '{protein}g protein · {time}',
    'meals.nav.home': 'Home',
    'meals.nav.stats': 'Stats',
    'meals.nav.profile': 'Profile',
    'meals.nav.addMeal': 'Add meal',
    'meals.nav.ariaLabel': 'Main navigation',
  },
  de: {
    'meals.header.title': 'Mahlzeiten',
    'meals.summary.calories': 'Kalorien',
    'meals.summary.protein': 'Protein',
    'meals.summary.caloriesValue': '{eaten} von {goal} kcal',
    'meals.rows.planned': 'Geplant · {time}',
    'meals.rows.proteinMeta': '{protein}g Protein · {time}',
    'meals.nav.home': 'Startseite',
    'meals.nav.stats': 'Statistiken',
    'meals.nav.profile': 'Profil',
    'meals.nav.addMeal': 'Mahlzeit hinzufügen',
    'meals.nav.ariaLabel': 'Hauptnavigation',
  },
  fr: {
    'meals.header.title': 'Repas',
    'meals.summary.calories': 'Calories',
    'meals.summary.protein': 'Protéines',
    'meals.summary.caloriesValue': '{eaten} sur {goal} kcal',
    'meals.rows.planned': 'Prévu · {time}',
    'meals.rows.proteinMeta': '{protein} g de protéines · {time}',
    'meals.nav.home': 'Accueil',
    'meals.nav.stats': 'Statistiques',
    'meals.nav.profile': 'Profil',
    'meals.nav.addMeal': 'Ajouter un repas',
    'meals.nav.ariaLabel': 'Navigation principale',
  },
  es: {
    'meals.header.title': 'Comidas',
    'meals.summary.calories': 'Calorías',
    'meals.summary.protein': 'Proteína',
    'meals.summary.caloriesValue': '{eaten} de {goal} kcal',
    'meals.rows.planned': 'Programada · {time}',
    'meals.rows.proteinMeta': '{protein}g de proteína · {time}',
    'meals.nav.home': 'Inicio',
    'meals.nav.stats': 'Estadísticas',
    'meals.nav.profile': 'Perfil',
    'meals.nav.addMeal': 'Añadir comida',
    'meals.nav.ariaLabel': 'Navegación principal',
  },
  ar: {
    'meals.header.title': 'الوجبات',
    'meals.summary.calories': 'السعرات الحرارية',
    'meals.summary.protein': 'البروتين',
    'meals.summary.caloriesValue': '{eaten} من {goal} سعرة حرارية',
    'meals.rows.planned': 'مجدولة · {time}',
    'meals.rows.proteinMeta': '{protein}غ بروتين · {time}',
    'meals.nav.home': 'الرئيسية',
    'meals.nav.stats': 'الإحصائيات',
    'meals.nav.profile': 'الملف الشخصي',
    'meals.nav.addMeal': 'إضافة وجبة',
    'meals.nav.ariaLabel': 'التنقل الرئيسي',
  },
}
