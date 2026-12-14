import { useTranslation } from 'react-i18next'

export function SessionCheckMessage() {
  const { t } = useTranslation('auth')
  return <p role="status">{t('checkingSession')}</p>
}
