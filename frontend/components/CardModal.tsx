'use client'

import * as Dialog from '@radix-ui/react-dialog'
import { useState } from 'react'
import { Card } from '@/lib/data'

interface Props {
  card: Card
  onClose: () => void
  onDelete: () => void
  onUpdate: (title: string, details: string, dueDate?: string) => void
}

export default function CardModal({ card, onClose, onDelete, onUpdate }: Props) {
  const [title, setTitle] = useState(card.title)
  const [details, setDetails] = useState(card.details)
  const [dueDate, setDueDate] = useState(card.dueDate ?? '')

  function handleSave() {
    const t = title.trim()
    if (!t) return
    onUpdate(t, details.trim(), dueDate || undefined)
    onClose()
  }

  return (
    <Dialog.Root open onOpenChange={(open) => { if (!open) onClose() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 backdrop-blur-sm z-40" />
        <Dialog.Content className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-50 bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 p-6 focus:outline-none">
          <Dialog.Title className="text-base font-semibold text-heading mb-5">Edit Card</Dialog.Title>

          <div className="space-y-4">
            <div>
              <label htmlFor="card-title" className="block text-xs font-medium text-muted mb-1.5">Title</label>
              <input
                id="card-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                onKeyDown={(e) => { if (e.key === 'Enter') handleSave() }}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-heading outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition"
              />
            </div>
            <div>
              <label htmlFor="card-details" className="block text-xs font-medium text-muted mb-1.5">Details</label>
              <textarea
                id="card-details"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                rows={4}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-heading outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition resize-none"
              />
            </div>
            <div>
              <label htmlFor="card-due" className="block text-xs font-medium text-muted mb-1.5">Due date</label>
              <input
                id="card-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm text-heading outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition"
              />
            </div>
          </div>

          <div className="flex items-center justify-between mt-6">
            <button
              onClick={onDelete}
              className="px-4 py-2 text-sm font-medium text-white bg-red-500 hover:bg-red-600 rounded-lg transition-colors"
            >
              Delete
            </button>
            <div className="flex gap-2">
              <button
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-muted hover:text-heading border border-gray-200 hover:border-gray-300 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!title.trim()}
                className="px-4 py-2 text-sm font-medium text-white bg-action hover:bg-action/90 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg transition-colors"
              >
                Save
              </button>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
