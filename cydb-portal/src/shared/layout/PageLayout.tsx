import {
  Button,
  Header,
  Menu,
  MenuItem,
  MenuTrigger,
  SvgCloseIcon,
  SvgUpRightFromSquareIcon,
} from '@bcgov/design-system-react-components'
import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Link, Outlet, useNavigate } from 'react-router'
import { LOGIN_PATH, SERVICES_PATH } from '../../routePaths'
import { startLogout } from '../../features/auth/authApi'
import { useAuth } from '../../features/auth/useAuth'
import { SUPPORT_URL } from '../../features/landing/links'
import './PageLayout.css'

function MenuButtonIcon({ isOpen }: { isOpen: boolean }) {
  if (isOpen) {
    return <SvgCloseIcon size="small" aria-hidden />
  }

  return (
    <svg
      className="page-layout__menu-icon"
      viewBox="0 0 16 16"
      aria-hidden="true"
    >
      <path d="M1 3h14M1 8h14M1 13h14" />
    </svg>
  )
}

export function PageLayout() {
  const { t } = useTranslation()
  const { state } = useAuth()
  const navigate = useNavigate()
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const session = state.status === 'authenticated' ? state.session : null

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
      >
        {session && (
          <MenuTrigger isOpen={isMenuOpen} onOpenChange={setIsMenuOpen}>
            <Button variant="secondary" aria-label={t('userMenu.button')}>
              <span>{t('userMenu.button')}</span>
              <MenuButtonIcon isOpen={isMenuOpen} />
            </Button>
            <Menu
              aria-label={t('userMenu.button')}
              className="bcds-react-aria-Menu page-layout__menu"
              placement="bottom end"
            >
              <MenuItem
                id="explore-services"
                href={SERVICES_PATH}
                textValue={t('userMenu.exploreServices')}
                onAction={() => navigate(SERVICES_PATH)}
              >
                {t('userMenu.exploreServices')}
              </MenuItem>
              <MenuItem
                id="contact-support"
                href={SUPPORT_URL}
                textValue={t('userMenu.contactSupport')}
              >
                <span className="page-layout__external-menu-item">
                  <span>{t('userMenu.contactSupport')}</span>
                  <SvgUpRightFromSquareIcon size="xsmall" aria-hidden />
                  <span className="page-layout__visually-hidden">
                    {t('userMenu.externalSite')}
                  </span>
                </span>
              </MenuItem>
              <MenuItem
                id="log-out"
                textValue={`${session.user.name}. ${t('userMenu.logOut')}`}
                onAction={startLogout}
              >
                <span className="page-layout__account-menu-item">
                  <span>{session.user.name}</span>
                  <span className="page-layout__logout">
                    {t('userMenu.logOut')}
                  </span>
                </span>
              </MenuItem>
            </Menu>
          </MenuTrigger>
        )}
      </Header>
      <main id="main-content" className="page-layout__main" tabIndex={-1}>
        <Outlet />
      </main>
    </div>
  )
}
