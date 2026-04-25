import { useState, useRef, useEffect } from 'react'
import { Drawer } from 'vaul'
import { useDevNotes, useSaveDevNote, useDeleteDevNote } from '../../hooks/useDevNotes'
import { format, parseISO } from 'date-fns'

interface Props {
  open: boolean
  onClose: () => void
}

export function DevNotesSheet({ open, onClose }: Props) {
  const { data: notes = [] } = useDevNotes()
  const saveNote = useSaveDevNote()
  const deleteNote = useDeleteDevNote()
  const [text, setText] = useState('')
  const [copied, setCopied] = useState(false)
  const textareaRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (open) setTimeout(() => textareaRef.current?.focus(), 300)
  }, [open])

  const handleAdd = async () => {
    const trimmed = text.trim()
    if (!trimmed) return
    await saveNote.mutateAsync({
      id: crypto.randomUUID(),
      createdAt: new Date().toISOString(),
      text: trimmed,
    })
    setText('')
    textareaRef.current?.focus()
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) handleAdd()
  }

  return (
    <Drawer.Root open={open} onOpenChange={(o) => !o && onClose()}>
      <Drawer.Portal>
        <Drawer.Overlay className="fixed inset-0 bg-black/40 z-50" />
        <Drawer.Content className="fixed bottom-0 left-0 right-0 z-50 bg-white rounded-t-2xl max-h-[85dvh] flex flex-col max-w-lg mx-auto">
          <div className="flex-shrink-0 w-10 h-1.5 bg-gray-300 rounded-full mx-auto mt-3 mb-2" />

          <div className="flex-shrink-0 flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <h3 className="text-base font-bold text-gray-900">Dev Notes</h3>
            <div className="flex items-center gap-2">
              {notes.length > 0 && (
                <button
                  onClick={() => {
                    const all = notes
                      .map((n) => `[${format(parseISO(n.createdAt), 'MMM d, yyyy · h:mm a')}]\n${n.text}`)
                      .join('\n\n')
                    navigator.clipboard.writeText(all)
                    setCopied(true)
                    setTimeout(() => setCopied(false), 2000)
                  }}
                  className="text-xs text-indigo-600 font-medium px-2 py-1 bg-indigo-50 rounded-lg"
                >
                  {copied ? 'Copied!' : 'Copy all'}
                </button>
              )}
              <button onClick={onClose} className="text-gray-400 p-1 text-lg leading-none">✕</button>
            </div>
          </div>

          {/* Input */}
          <div className="flex-shrink-0 px-4 py-3 border-b border-gray-100">
            <textarea
              ref={textareaRef}
              value={text}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="What's on your mind? (⌘↵ to save)"
              rows={3}
              className="w-full text-sm border border-gray-200 rounded-lg p-2.5 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
            <button
              onClick={handleAdd}
              disabled={!text.trim() || saveNote.isPending}
              className="mt-2 w-full bg-indigo-600 text-white text-sm font-medium rounded-lg py-2.5 disabled:opacity-40 active:bg-indigo-700 transition-colors"
            >
              Save note
            </button>
          </div>

          {/* Notes list */}
          <div className="flex-1 overflow-y-auto px-4 py-3 space-y-2">
            {notes.length === 0 && (
              <p className="text-center text-sm text-gray-400 py-8">No notes yet.</p>
            )}
            {notes.map((note) => (
              <div key={note.id} className="bg-gray-50 rounded-xl p-3 flex gap-3 items-start">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-800 whitespace-pre-wrap">{note.text}</p>
                  <p className="text-xs text-gray-400 mt-1.5">
                    {format(parseISO(note.createdAt), 'MMM d, yyyy · h:mm a')}
                  </p>
                </div>
                <button
                  onClick={() => deleteNote.mutate(note.id)}
                  className="text-gray-300 hover:text-red-400 flex-shrink-0 mt-0.5 transition-colors"
                  aria-label="Delete note"
                >
                  <TrashIcon />
                </button>
              </div>
            ))}
          </div>
        </Drawer.Content>
      </Drawer.Portal>
    </Drawer.Root>
  )
}

function TrashIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14H6L5 6" />
      <path d="M10 11v6M14 11v6" />
      <path d="M9 6V4h6v2" />
    </svg>
  )
}
