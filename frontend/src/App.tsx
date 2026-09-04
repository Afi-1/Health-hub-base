import { Navigate, Route, Routes } from 'react-router-dom'
import { AppLayout } from './components/AppLayout'
import { ProtectedRoute, PublicOnlyRoute } from './components/ProtectedRoute'
import { ForgotPasswordPage } from './pages/auth/ForgotPasswordPage'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { ResetPasswordPage } from './pages/auth/ResetPasswordPage'
import { VerifyEmailPage } from './pages/auth/VerifyEmailPage'
import { HomePage } from './pages/HomePage'
import { InsightsPage } from './pages/InsightsPage'
import { MealDetailPage } from './pages/nutrition/MealDetailPage'
import { MealLogPage } from './pages/nutrition/MealLogPage'
import { NutritionGoalPage } from './pages/nutrition/NutritionGoalPage'
import { SavedMealsPage } from './pages/nutrition/SavedMealsPage'
import { ProfilePage } from './pages/ProfilePage'
import { ExercisePage } from './pages/track/ExercisePage'
import { MoodPage } from './pages/track/MoodPage'
import { SleepPage } from './pages/track/SleepPage'
import { WaterPage } from './pages/track/WaterPage'
import { WeightPage } from './pages/track/WeightPage'
import { TrackPage } from './pages/TrackPage'

export default function App() {
  return (
    <Routes>
      <Route element={<PublicOnlyRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/verify-email" element={<VerifyEmailPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/track" element={<TrackPage />} />
          <Route path="/insights" element={<InsightsPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>

        <Route path="/track/water" element={<WaterPage />} />
        <Route path="/track/sleep" element={<SleepPage />} />
        <Route path="/track/exercise" element={<ExercisePage />} />
        <Route path="/track/weight" element={<WeightPage />} />
        <Route path="/track/mood" element={<MoodPage />} />

        <Route path="/nutrition/goal" element={<NutritionGoalPage />} />
        <Route path="/nutrition/log" element={<MealLogPage />} />
        <Route path="/nutrition/meals" element={<SavedMealsPage />} />
        <Route path="/nutrition/meals/:id" element={<MealDetailPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
