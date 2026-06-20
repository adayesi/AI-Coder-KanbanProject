'use client'

import { SortableContext, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useEffect, useRef, useState } from 'react'
import { Card, Column } from '@/lib/data'
import CardItem from './Card'

interface Props {
  column: Column
  cards: Card[]
  accentColor: string
  onRename: (name: string) => void
  onAddCard: () => void
  onSelectCard: (id: string) => void
  isDraggingCard: boolean
}

export default function KanbanColumn({
  column,
  cards,
  accentColor,
  onRename,
  onAddCard,
  onSelectCard,
  isDraggingCard,
}: Props) {
  const [isEditing, setIsEditing] = useState(false)
  const [draftName, setDraftName] = useState(column.name)
  const inputRef = useRef<HTMLInputElement>(null)

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging: isColumnDragging,
  } = useSortable({ id: column.id, data: { type: 'column' } })

  const style = { transform: CSS.Transform.toString(transform), transition }

  useEffect(() => {
    if (isEditing) inputRef.current?.focus()
  }, [isEditing])

  function commitRename() {
    setIsEditing(false)
    const trimmed = draftName.trim()
    if (trimmed && trimmed !== column.name) onRename(trimmed)
    else setDraftName(column.name)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (e.key === 'Enter') commitRename()
    if (e.key === 'Escape') { setDraftName(column.name); setIsEditing(false) }
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      className={[
        'flex flex-col w-72 flex-shrink-0 rounded-xl bg-[#f4f5f7]',
        isColumnDragging ? 'opacity-40 shadow-none' : '',
      ]
        .filter(Boolean)
        .join(' ')}
    >
      {/* Header */}
      <div className="px-4 pt-4 pb-3">
        <div className="border-t-4 pt-2" style={{ borderColor: accentColor }}>
          <div className="flex items-center gap-2">
            {/* Drag handle */}
            <div
              {...listeners}
              className="flex flex-col gap-[3px] cursor-grab active:cursor-grabbing flex-shrink-0 p-1 rounded hover:bg-black/5 group"
              title="Drag to reorder"
            >
              {[0, 1, 2].map((i) => (
                <div key={i} className="w-3.5 h-0.5 bg-muted/30 rounded group-hover:bg-muted/60 transition-colors" />
              ))}
            </div>

            {isEditing ? (
              <input
                ref={inputRef}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                onBlur={commitRename}
                onKeyDown={handleKeyDown}
                className="flex-1 text-sm font-semibold text-heading bg-transparent border-b outline-none"
                style={{ borderColor: accentColor }}
              />
            ) : (
              <h2
                className="flex-1 text-sm font-semibold text-heading cursor-pointer transition-colors truncate"
                style={{ ['--hover-color' as string]: accentColor }}
                onMouseEnter={(e) => (e.currentTarget.style.color = accentColor)}
                onMouseLeave={(e) => (e.currentTarget.style.color = '')}
                onClick={() => setIsEditing(true)}
                title="Click to rename"
              >
                {column.name}
              </h2>
            )}

            <span
              className="text-xs font-semibold rounded-full px-2 py-0.5 flex-shrink-0"
              style={{ backgroundColor: `${accentColor}22`, color: accentColor }}
            >
              {cards.length}
            </span>
          </div>
        </div>
      </div>

      {/* Cards */}
      <div
        className="flex flex-col gap-2 px-3 pb-3 min-h-20 flex-1 rounded-b-xl transition-colors duration-150"
        style={isDraggingCard && !isColumnDragging ? { backgroundColor: `${accentColor}12` } : undefined}
      >
        <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
          {cards.map((card) => (
            <CardItem key={card.id} card={card} onClick={() => onSelectCard(card.id)} />
          ))}
        </SortableContext>
      </div>

      {/* Add card */}
      <button
        onClick={onAddCard}
        className="mx-3 mb-3 py-2 flex items-center justify-center gap-1 text-sm text-muted hover:text-primary hover:bg-white rounded-lg transition-all duration-150"
      >
        <span className="text-base leading-none font-light">+</span>
        Add card
      </button>
    </div>
  )
}
