import { useState } from 'react'
import { DevNotesSheet } from './DevNotesSheet'

export function DevNotesButton() {
  const [open, setOpen] = useState(false)

  return (
    <>
      <button
        onClick={() => setOpen(true)}
        className="fixed bottom-20 right-4 z-30 w-12 h-12 bg-indigo-600 text-white rounded-full shadow-lg flex items-center justify-center active:bg-indigo-700 transition-colors"
        aria-label="Dev notes"
      >
        <PencilIcon />
      </button>
      <DevNotesSheet open={open} onClose={() => setOpen(false)} />
    </>
  )
}

function PencilIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 20h9" />
      <path d="M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z" />
    </svg>
  )
}
