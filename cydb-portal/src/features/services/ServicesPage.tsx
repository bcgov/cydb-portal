import { Button, Link } from '@bcgov/design-system-react-components'
import { Trans, useTranslation } from 'react-i18next'
import { Link as RouterLink } from 'react-router'
import { LOGIN_PATH } from '../../routePaths'
import { ServiceCard } from './ServiceCard'
import './ServicesPage.css'

const ELIGIBILITY_URL =
  'https://www2.gov.bc.ca/gov/content/health/managing-your-health/child-behaviour-development/support-needs/financial-supports/disability-benefit#eligibility-and-funding'

export function ExploreServicesPage() {
  const { t } = useTranslation('exploreServices')

  return (
    <div className="services">
      <title>{t('pageTitle')}</title>
      <nav className="services__breadcrumb" aria-label={t('breadcrumb')}>
        <RouterLink to={LOGIN_PATH}>{t('home')}</RouterLink>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{t('heading')}</span>
      </nav>
      <h1 className="services__heading">{t('heading')}</h1>
      <p className="services__intro">{t('intro')}</p>
      <ServiceCard
        title={t('disabilityBenefit.title')}
        description={
          <>
            {t('disabilityBenefit.description')}{' '}
            <Link href={ELIGIBILITY_URL}>
              {t('disabilityBenefit.eligibility')}
            </Link>
          </>
        }
      >
        <div className="services__actions">
          <section className="services__action">
            <h3>{t('disabilityBenefit.applicationTitle')}</h3>
            <p>{t('disabilityBenefit.applicationDescription')}</p>
            <Button size="small">{t('disabilityBenefit.apply')}</Button>
          </section>
          <section className="services__action">
            <h3>{t('disabilityBenefit.accessTitle')}</h3>
            <p>
              <Trans
                ns="exploreServices"
                i18nKey="disabilityBenefit.accessDescription"
                components={{ strong: <strong /> }}
              />
            </p>
            <Button size="small">{t('disabilityBenefit.requestAccess')}</Button>
          </section>
        </div>
      </ServiceCard>
    </div>
  )
}
