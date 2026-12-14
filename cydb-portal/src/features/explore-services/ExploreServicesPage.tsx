import { useTranslation } from 'react-i18next'

export function ExploreServicesPage() {
  const { t } = useTranslation('exploreServices')

  return (
    <>
      <title>{t('pageTitle')}</title>
      <h1>{t('heading')}</h1>
      <p>{t('comingSoon')}</p>
    </>
  )
}
