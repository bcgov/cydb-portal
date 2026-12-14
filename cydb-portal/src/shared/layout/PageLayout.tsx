import { Header } from '@bcgov/design-system-react-components'
import { useTranslation } from 'react-i18next'
import { Link, Outlet } from 'react-router'
import { LOGIN_PATH } from '../../routePaths'
import './PageLayout.css'

export function PageLayout() {
  const { t } = useTranslation()

  return (
    <div className="page-layout">
      <Header
        title={t('portalName')}
        logoLinkElement={<Link to={LOGIN_PATH} title={t('homeLinkTitle')} />}
        skipLinks={[
          <a key="main-content" href="#main-content">
            {t('skipToMainContent')}
          </a>,
        ]}
      />
      <main id="main-content" className="page-layout__main" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  )
}
