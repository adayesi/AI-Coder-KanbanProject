'use client'

import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Card } from '@/lib/data'

interface Props {
  card: Card
  onClick?: () => void
  isOverlay?: boolean
}

function dueDateDisplay(dateStr: string) {
  const date = new Date(dateStr + 'T00:00:00')
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const diff = Math.round((date.getTime() - today.getTime()) / 86400000)
  if (diff < 0) return { label: `${Math.abs(diff)}d overdue`, variant: 'overdue' as const }
  if (diff === 0) return { label: 'Due today', variant: 'today' as const }
  if (diff === 1) return { label: 'Due tomorrow', variant: 'soon' as const }
  return {
    label: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    variant: 'normal' as const,
  }
}

const badgeClass = {
  overdue: 'bg-red-50 text-red-500 border-red-200',
  today: 'bg-amber-50 text-amber-600 border-amber-200',
  soon: 'bg-blue-50 text-primary border-blue-200',
  normal: 'bg-gray-50 text-muted border-gray-200',
}

export default function CardItem({ card, onClick, isOverlay }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card.id,
    data: { type: 'card' },
  })

  const style = { transform: CSS.Transform.toString(transform), transition }
  const due = card.dueDate ? dueDateDisplay(card.dueDate) : null

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={isDragging ? undefined : onClick}
      className={[
        'bg-white rounded-lg p-3 border-l-4 border-accent shadow-sm',
        'cursor-grab active:cursor-grabbing select-none',
        'hover:shadow-lg hover:-translate-y-0.5 transition-all duration-200',
        isDragging && !isOverlay ? 'opacity-30 shadow-none' : '',
        isOverlay ? 'shadow-2xl rotate-1 scale-[1.03]' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <p className="text-sm font-semibold text-heading leading-snug">{card.title}</p>
      {card.details && (
        <p className="text-xs text-muted mt-1 line-clamp-2 leading-relaxed">{card.details}</p>
      )}
      {due && (
        <span
          className={`inline-block mt-2 text-xs font-medium px-2 py-0.5 rounded-full border ${badgeClass[due.variant]}`}
        >
          {due.label}
        </span>
      )}
    </div>
  )
}
