import {
  Button,
  InlineAlert,
  Link,
} from '@bcgov/design-system-react-components'
import { useTranslation } from 'react-i18next'
import { useNavigate, useSearchParams } from 'react-router'
import { SERVICES_PATH } from '../../routePaths'
import { startLogin } from '../auth/authApi'
import { getSafeReturnTo } from '../auth/returnTo'
import { useAuth } from '../auth/useAuth'
import { REGISTER_URL, SUPPORT_URL } from './links'
import './LandingPage.css'

export function LandingPage() {
  const { t } = useTranslation('landing')
  const { state } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const hasLoginError = searchParams.has('error')

  function handleLogin() {
    if (state.status === 'authenticated') {
      navigate(getSafeReturnTo(searchParams.get('returnTo') ?? SERVICES_PATH))
      return
    }
    startLogin(getSafeReturnTo(searchParams.get('returnTo')))
  }

  return (
    <div className="landing">
      <title>{t('pageTitle')}</title>
      <section className="landing__card" aria-labelledby="landing-heading">
        {hasLoginError && (
          <InlineAlert
            variant="danger"
            title={t('loginError.title')}
            description={t('loginError.description')}
          />
        )}
        <h1 id="landing-heading" className="landing__heading">
          {t('heading')}
        </h1>
        <p className="landing__text">{t('intro')}</p>
        <ul className="landing__services">
          <li>{t('services.disabilityBenefit')}</li>
          <li>{t('services.autismFunding')}</li>
          <li>{t('services.atHomeProgram')}</li>
        </ul>
        <p className="landing__text">{t('oneAccount')}</p>
        <Button
          variant="primary"
          size="large"
          onPress={handleLogin}
          isDisabled={state.status === 'loading'}
        >
          {t('loginButton')}
        </Button>
        <p className="landing__text">
          <Link href={REGISTER_URL}>{t('registerNow')}</Link>
        </p>
      </section>
      <p className="landing__help">
        {t('needHelp')} <Link href={SUPPORT_URL}>{t('contactSupport')}</Link>
      </p>
    </div>
  )
}
