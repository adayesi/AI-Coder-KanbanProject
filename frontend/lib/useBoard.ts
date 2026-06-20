import { useState, useCallback, useEffect, useRef } from 'react'
import { Column, Card, initialColumns, initialCards } from './data'

const STORAGE_KEY = 'kanban-data'

function loadSaved(): { cards: Card[]; columns: Column[] } | null {
  if (typeof window === 'undefined') return null
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const parsed = JSON.parse(raw)
    if (parsed?.cards?.length && parsed?.columns?.length) return parsed
  } catch {}
  return null
}

export function useBoard() {
  const [columns, setColumns] = useState<Column[]>(() => loadSaved()?.columns ?? initialColumns)
  const [cards, setCards] = useState<Card[]>(() => loadSaved()?.cards ?? initialCards)

  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  useEffect(() => {
    if (saveTimer.current) clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ cards, columns }))
      } catch {}
    }, 400)
    return () => { if (saveTimer.current) clearTimeout(saveTimer.current) }
  }, [cards, columns])

  const renameColumn = useCallback((id: string, name: string) => {
    setColumns((prev) => prev.map((c) => (c.id === id ? { ...c, name } : c)))
  }, [])

  const reorderColumns = useCallback((activeId: string, overId: string) => {
    setColumns((prev) => {
      const from = prev.findIndex((c) => c.id === activeId)
      const to = prev.findIndex((c) => c.id === overId)
      if (from === -1 || to === -1) return prev
      const next = [...prev]
      const [removed] = next.splice(from, 1)
      next.splice(to, 0, removed)
      return next
    })
  }, [])

  const addCard = useCallback(
    (columnId: string, title: string, details: string, dueDate?: string) => {
      const card: Card = { id: `card-${Date.now()}`, columnId, title, details, dueDate }
      setCards((prev) => [...prev, card])
    },
    [],
  )

  const deleteCard = useCallback((id: string) => {
    setCards((prev) => prev.filter((c) => c.id !== id))
  }, [])

  const updateCard = useCallback(
    (id: string, title: string, details: string, dueDate?: string) => {
      setCards((prev) => prev.map((c) => (c.id === id ? { ...c, title, details, dueDate } : c)))
    },
    [],
  )

  const moveCard = useCallback(
    (cardId: string, targetColumnId: string, overCardId: string | null) => {
      setCards((prev) => {
        const fromIdx = prev.findIndex((c) => c.id === cardId)
        if (fromIdx === -1) return prev
        const card = prev[fromIdx]
        const updated = { ...card, columnId: targetColumnId }
        const without = [...prev.slice(0, fromIdx), ...prev.slice(fromIdx + 1)]
        if (overCardId === null) return [...without, updated]
        const toIdx = without.findIndex((c) => c.id === overCardId)
        if (toIdx === -1) return [...without, updated]
        return [...without.slice(0, toIdx), updated, ...without.slice(toIdx)]
      })
    },
    [],
  )

  const restoreState = useCallback((savedCards: Card[], savedColumns: Column[]) => {
    setCards(savedCards)
    setColumns(savedColumns)
  }, [])

  return {
    columns,
    cards,
    renameColumn,
    reorderColumns,
    addCard,
    deleteCard,
    updateCard,
    moveCard,
    restoreState,
  }
}
