import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { LoadingScreen } from './components/LoadingScreen'
import { AdminRoute, ProtectedRoute, PublicOnlyRoute } from './components/ProtectedRoute'
import { useAuth } from './context/auth'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage'
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage'
import { DashboardPage } from './pages/DashboardPage'
import { JournalPage } from './pages/JournalPage'
import { LandingPage } from './pages/LandingPage'
import { MealDetailPage } from './pages/nutrition/MealDetailPage'
import { MealLogPage } from './pages/nutrition/MealLogPage'
import { NutritionPage } from './pages/nutrition/NutritionPage'
import { SavedMealsPage } from './pages/nutrition/SavedMealsPage'
import { ProfilePage } from './pages/ProfilePage'
import { ExercisePage } from './pages/track/ExercisePage'
import { MoodPage } from './pages/track/MoodPage'
import { SleepPage } from './pages/track/SleepPage'
import { WaterPage } from './pages/track/WaterPage'
import { WeightPage } from './pages/track/WeightPage'
import { TrackPage } from './pages/TrackPage'

// Charts (Recharts) and the admin console are the heaviest screens: load them on demand.
const InsightsPage = lazy(() => import('./pages/InsightsPage'))
const AdminPage = lazy(() => import('./pages/admin/AdminPage'))

/** `/` is the marketing page for visitors and the dashboard for signed-in users. */
function RootRoute() {
  const { user, isLoading } = useAuth()
  if (isLoading) return <LoadingScreen />
  return user ? <Navigate to="/dashboard" replace /> : <LandingPage />
}

export default function App() {
  return (
    <Suspense fallback={<LoadingScreen />}>
      <Routes>
        <Route path="/" element={<RootRoute />} />

        <Route element={<PublicOnlyRoute />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/verify-email" element={<VerifyEmailPage />} />

        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route path="/dashboard" element={<DashboardPage />} />

            <Route path="/track" element={<TrackPage />} />
            <Route path="/track/water" element={<WaterPage />} />
            <Route path="/track/sleep" element={<SleepPage />} />
            <Route path="/track/exercise" element={<ExercisePage />} />
            <Route path="/track/weight" element={<WeightPage />} />
            <Route path="/track/mood" element={<MoodPage />} />

            <Route path="/nutrition" element={<NutritionPage />} />
            <Route path="/nutrition/log" element={<MealLogPage />} />
            <Route path="/nutrition/meals" element={<SavedMealsPage />} />
            <Route path="/nutrition/meals/:id" element={<MealDetailPage />} />
            <Route path="/nutrition/goal" element={<Navigate to="/nutrition" replace />} />

            <Route path="/journal" element={<JournalPage />} />
            <Route path="/insights" element={<InsightsPage />} />
            <Route path="/profile" element={<ProfilePage />} />

            <Route element={<AdminRoute />}>
              <Route path="/admin" element={<AdminPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  )
}
