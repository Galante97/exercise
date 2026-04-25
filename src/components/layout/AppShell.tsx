import { Outlet } from 'react-router-dom'
import { BottomNav } from './BottomNav'
import { DevNotesButton } from '../devnotes/DevNotesButton'

export function AppShell() {
  return (
    <div className="min-h-svh bg-gray-50">
      <main className="pb-20 max-w-lg mx-auto">
        <Outlet />
      </main>
      <BottomNav />
      <DevNotesButton />
    </div>
  )
}
