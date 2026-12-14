import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import { auth } from '../features/auth/locales/en'
import { exploreServices } from '../features/explore-services/locales/en'
import { landing } from '../features/landing/locales/en'
import { common } from '../shared/locales/en'

export const defaultNamespace = 'common'

export const resources = {
  en: { common, auth, landing, exploreServices },
}

void i18n.use(initReactI18next).init({
  resources,
  lng: 'en',
  fallbackLng: 'en',
  defaultNS: defaultNamespace,
  interpolation: {
    // React already escapes rendered values.
    escapeValue: false,
  },
})

export default i18n
