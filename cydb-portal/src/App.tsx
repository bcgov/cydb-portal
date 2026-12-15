import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthCallbackPage } from './features/auth/AuthCallbackPage'
import { AuthProvider } from './features/auth/AuthProvider'
import { RequireAuth } from './features/auth/RequireAuth'
import { ExploreServicesPage } from './features/explore-services/ExploreServicesPage'
import { LandingPage } from './features/landing/LandingPage'
import {
  AUTH_CALLBACK_PATH,
  EXPLORE_SERVICES_PATH,
  LOGIN_PATH,
} from './routePaths'
import { PageLayout } from './shared/layout/PageLayout'

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<PageLayout />}>
        {/* Unauthenticated pages: reachable with or without a session */}
        <Route index element={<Navigate to={LOGIN_PATH} replace />} />
        <Route path={LOGIN_PATH} element={<LandingPage />} />
        <Route path={AUTH_CALLBACK_PATH} element={<AuthCallbackPage />} />

        {/* Authenticated pages: require a valid session */}
        <Route element={<RequireAuth />}>
          <Route
            path={EXPLORE_SERVICES_PATH}
            element={<ExploreServicesPage />}
          />
        </Route>

        <Route
          path="*"
          element={<Navigate to={EXPLORE_SERVICES_PATH} replace />}
        />
      </Route>
    </Routes>
  )
}

export function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
