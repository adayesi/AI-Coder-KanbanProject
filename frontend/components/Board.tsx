'use client'

import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragOverlay,
  DragStartEvent,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable'
import { useRef, useState } from 'react'
import { Card, Column } from '@/lib/data'
import { useBoard } from '@/lib/useBoard'
import KanbanColumn from './Column'
import CardItem from './Card'
import CardModal from './CardModal'
import AddCardModal from './AddCardModal'

const COLUMN_COLORS = ['#209dd7', '#ecad0a', '#753991', '#10b981', '#ef4444']

export default function Board() {
  const {
    columns,
    cards,
    renameColumn,
    reorderColumns,
    addCard,
    deleteCard,
    updateCard,
    moveCard,
    restoreState,
  } = useBoard()

  const [activeId, setActiveId] = useState<string | null>(null)
  const [activeType, setActiveType] = useState<'card' | 'column' | null>(null)
  const [selectedCardId, setSelectedCardId] = useState<string | null>(null)
  const [addingToColumnId, setAddingToColumnId] = useState<string | null>(null)

  const savedCards = useRef<Card[]>([])
  const savedColumns = useRef<Column[]>([])

  const activeCard = activeId && activeType === 'card' ? cards.find((c) => c.id === activeId) : null
  const activeColumn = activeId && activeType === 'column' ? columns.find((c) => c.id === activeId) : null
  const selectedCard = selectedCardId ? cards.find((c) => c.id === selectedCardId) : null

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  function handleDragStart({ active }: DragStartEvent) {
    const type = active.data.current?.type as 'card' | 'column'
    setActiveId(String(active.id))
    setActiveType(type)
    savedCards.current = [...cards]
    savedColumns.current = [...columns]
  }

  function handleDragOver({ active, over }: DragOverEvent) {
    if (!over || active.id === over.id) return

    const activeType = active.data.current?.type
    const overType = over.data.current?.type

    if (activeType === 'card') {
      const activeCard = cards.find((c) => c.id === String(active.id))
      if (!activeCard) return

      const targetColumnId =
        overType === 'column'
          ? String(over.id)
          : cards.find((c) => c.id === String(over.id))?.columnId

      // Live preview: move card to new column (appended to end)
      if (targetColumnId && targetColumnId !== activeCard.columnId) {
        moveCard(String(active.id), targetColumnId, null)
      }
    } else if (activeType === 'column' && overType === 'column') {
      // Live column reordering
      reorderColumns(String(active.id), String(over.id))
    }
  }

  function handleDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null)
    setActiveType(null)
    if (!over || active.id === over.id) return

    const activeType = active.data.current?.type
    const overType = over.data.current?.type

    // Finalize card position when dropped on another card
    if (activeType === 'card' && overType === 'card') {
      const overCard = cards.find((c) => c.id === String(over.id))
      if (overCard) {
        moveCard(String(active.id), overCard.columnId, String(over.id))
      }
    }
    // Column reorder + card-on-column are already handled live in dragOver
  }

  function handleDragCancel() {
    setActiveId(null)
    setActiveType(null)
    restoreState(savedCards.current, savedColumns.current)
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <header
        className="flex-shrink-0 relative overflow-hidden px-8 py-4 flex items-center justify-between"
        style={{ background: 'linear-gradient(135deg, #021533 0%, #032147 55%, #04306b 100%)' }}
      >
        {/* Decorative glows */}
        <div
          className="absolute top-0 right-1/4 w-96 h-full pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at center, rgba(32,157,215,0.18), transparent 70%)' }}
        />
        <div
          className="absolute -bottom-5 left-2/3 w-48 h-14 rounded-full blur-2xl pointer-events-none"
          style={{ background: 'rgba(117,57,145,0.28)' }}
        />

        {/* Logo */}
        <div className="relative flex items-center gap-4">
          {/* Kanban board icon */}
          <div className="flex gap-1 items-end px-2.5 py-2 rounded-xl border" style={{ backgroundColor: 'rgba(255,255,255,0.1)', borderColor: 'rgba(255,255,255,0.18)', height: 42 }}>
            <div className="flex flex-col gap-0.5 justify-start">
              <div className="w-2 rounded-sm" style={{ height: 14, backgroundColor: '#ecad0a' }} />
              <div className="w-2 rounded-sm" style={{ height: 8, backgroundColor: 'rgba(236,173,10,0.4)' }} />
            </div>
            <div className="flex flex-col gap-0.5 justify-start">
              <div className="w-2 rounded-sm" style={{ height: 8, backgroundColor: '#209dd7' }} />
              <div className="w-2 rounded-sm" style={{ height: 14, backgroundColor: 'rgba(32,157,215,0.4)' }} />
            </div>
            <div className="flex flex-col gap-0.5 justify-start">
              <div className="w-2 rounded-sm" style={{ height: 11, backgroundColor: '#753991' }} />
              <div className="w-2 rounded-sm" style={{ height: 8, backgroundColor: 'rgba(117,57,145,0.4)' }} />
            </div>
          </div>

          <div>
            <div className="flex items-baseline gap-1.5">
              <h1 className="text-white text-xl font-bold tracking-tight">Kanban</h1>
              <span className="text-xl font-bold tracking-tight" style={{ color: '#ecad0a' }}>Board</span>
            </div>
            <p className="text-xs tracking-widest uppercase mt-0.5" style={{ color: 'rgba(255,255,255,0.38)' }}>
              Project Management
            </p>
          </div>
        </div>

        {/* Right: color pills + avatar */}
        <div className="relative flex items-center gap-3">
          <div className="hidden sm:flex gap-1.5">
            {COLUMN_COLORS.map((c, i) => (
              <div key={i} className="w-2.5 h-2.5 rounded-full shadow-sm" style={{ backgroundColor: c }} />
            ))}
          </div>
          <div className="hidden sm:block w-px h-5" style={{ backgroundColor: 'rgba(255,255,255,0.15)' }} />
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold border-2"
              style={{ background: 'linear-gradient(135deg, #ecad0a, #209dd7)', borderColor: 'rgba(255,255,255,0.22)' }}
            >
              A
            </div>
            <span className="text-xs hidden sm:block" style={{ color: 'rgba(255,255,255,0.5)' }}>Adayesi</span>
          </div>
        </div>
      </header>

      {/* Board */}
      <main className="flex-1 overflow-hidden board-bg">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <div className="flex gap-5 h-full overflow-x-auto p-6 items-start board-scroll">
            <SortableContext
              items={columns.map((c) => c.id)}
              strategy={horizontalListSortingStrategy}
            >
              {columns.map((col, idx) => (
                <KanbanColumn
                  key={col.id}
                  column={col}
                  cards={cards.filter((c) => c.columnId === col.id)}
                  accentColor={COLUMN_COLORS[idx % COLUMN_COLORS.length]}
                  onRename={(name) => renameColumn(col.id, name)}
                  onAddCard={() => setAddingToColumnId(col.id)}
                  onSelectCard={setSelectedCardId}
                  isDraggingCard={!!activeId && activeType === 'card'}
                />
              ))}
            </SortableContext>
          </div>

          <DragOverlay dropAnimation={null}>
            {activeCard ? (
              <CardItem card={activeCard} isOverlay />
            ) : activeColumn ? (
              <div className="flex flex-col w-72 flex-shrink-0 rounded-xl bg-[#f4f5f7] shadow-2xl rotate-1 scale-[1.03] opacity-95">
                <div className="px-4 pt-4 pb-3">
                  <div className="border-t-4 border-primary pt-2">
                    <h2 className="text-sm font-semibold text-heading">{activeColumn.name}</h2>
                  </div>
                </div>
                <div className="flex-1 px-3 pb-3 min-h-20" />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </main>

      {selectedCard && (
        <CardModal
          card={selectedCard}
          onClose={() => setSelectedCardId(null)}
          onDelete={() => { deleteCard(selectedCard.id); setSelectedCardId(null) }}
          onUpdate={(title, details, dueDate) => updateCard(selectedCard.id, title, details, dueDate)}
        />
      )}

      {addingToColumnId && (
        <AddCardModal
          onClose={() => setAddingToColumnId(null)}
          onAdd={(title, details, dueDate) => {
            addCard(addingToColumnId, title, details, dueDate)
            setAddingToColumnId(null)
          }}
        />
      )}
    </div>
  )
}
