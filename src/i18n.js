/**
 * Minimal i18n helper for the preview sandbox.
 * Merges per-screen translation dicts, exposes t(key, values).
 *
 * Current language: el (hardcoded). For testing other locales append
 * ?lang=en|de|fr|es|ar to the URL.
 */
import foodDetailDict from './screens/foodDetail.i18n'
import profileSettingsDict from './screens/profileSettings.i18n'
import goalsMacrosDict from './screens/goalsMacros.i18n'
import personalInfoDict from './screens/personalInfo.i18n'
import glp1ModeDict from './screens/glp1Mode.i18n'
import editMealDict from './screens/editMeal.i18n'
import preferencesDict from './screens/preferences.i18n'
import aiCreditsDict from './screens/aiCredits.i18n'
import donationCheckoutDict from './screens/donationCheckout.i18n'
import privacyDict from './screens/privacy.i18n'
import helpDict from './screens/help.i18n'
import dataExportDict from './screens/dataExport.i18n'
import aboutDict from './screens/about.i18n'
import termsDict from './screens/terms.i18n'
import notificationsDict from './screens/notifications.i18n'
import mealsDict from './screens/meals.i18n'
import chefDict from './screens/chef.i18n'
import fridgeScanDict from './screens/fridgeScan.i18n'
import mealPlanDict from './screens/mealPlan.i18n'
import lowCreditsDict from './screens/lowCredits.i18n'
import recipeDict from './screens/recipe.i18n'
import coachDict from './screens/coach.i18n'
import calculatorsDict from './screens/calculators.i18n'
import gymDict from './screens/gym.i18n'
import progressDict from './screens/progress.i18n'
import recognizeDict from './screens/recognize.i18n'
import foodSearchDict from './screens/foodSearch.i18n'
import addFoodDict from './screens/addFood.i18n'
import quickMenuDict from './screens/quickMenu.i18n'

const DICTS = [foodDetailDict, profileSettingsDict, goalsMacrosDict, personalInfoDict, glp1ModeDict, editMealDict, preferencesDict, aiCreditsDict, donationCheckoutDict, privacyDict, helpDict, dataExportDict, aboutDict, termsDict, notificationsDict, mealsDict, chefDict, fridgeScanDict, mealPlanDict, lowCreditsDict, recipeDict, coachDict, calculatorsDict, gymDict, progressDict, recognizeDict, foodSearchDict, addFoodDict, quickMenuDict]

function mergeDicts(dicts) {
  const out = {}
  for (const dict of dicts) {
    for (const lang of Object.keys(dict)) {
      out[lang] = { ...(out[lang] || {}), ...dict[lang] }
    }
  }
  return out
}

const T = mergeDicts(DICTS)

function getLang() {
  if (typeof window === 'undefined') return 'el'
  const urlLang = new URLSearchParams(window.location.search).get('lang')
  if (urlLang && T[urlLang]) return urlLang
  return 'el'
}

function interpolate(str, values) {
  if (!values) return str
  return str.replace(/\{(\w+)\}/g, (_, k) =>
    values[k] !== undefined ? String(values[k]) : `{${k}}`
  )
}

export function t(key, values) {
  const lang = getLang()
  const raw = (T[lang] && T[lang][key]) || (T.el && T.el[key]) || key
  return interpolate(raw, values)
}
