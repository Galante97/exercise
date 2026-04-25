import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { AppShell } from './components/layout/AppShell'
import { DashboardPage } from './pages/DashboardPage'
import { LibraryPage } from './pages/LibraryPage'
import { ExerciseFormPage } from './pages/ExerciseFormPage'
import { WorkoutSelectorPage } from './pages/WorkoutSelectorPage'
import { WorkoutPage } from './pages/WorkoutPage'
import { ProgramDayFormPage } from './pages/ProgramDayFormPage'
import { AdHocSessionPage } from './pages/AdHocSessionPage'
import { ProgressionPage } from './pages/ProgressionPage'
import { HistoryPage } from './pages/HistoryPage'
import { SettingsPage } from './pages/SettingsPage'

const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <DashboardPage /> },
      { path: 'library', element: <LibraryPage /> },
      { path: 'library/new', element: <ExerciseFormPage /> },
      { path: 'library/:exerciseId/edit', element: <ExerciseFormPage /> },
      { path: 'workout', element: <WorkoutSelectorPage /> },
      { path: 'workout/new', element: <ProgramDayFormPage /> },
      { path: 'workout/adhoc', element: <AdHocSessionPage /> },
      { path: 'workout/session', element: <WorkoutPage /> },
      { path: 'workout/:dayId', element: <WorkoutPage /> },
      { path: 'workout/:dayId/edit', element: <ProgramDayFormPage /> },
      { path: 'progression', element: <ProgressionPage /> },
      { path: 'history', element: <HistoryPage /> },
      { path: 'settings', element: <SettingsPage /> },
    ],
  },
])

export function App() {
  return <RouterProvider router={router} />
}
