import { renderHook, act } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import { useBoard } from '@/lib/useBoard'

describe('useBoard', () => {
  it('initialises with 5 columns and dummy cards', () => {
    const { result } = renderHook(() => useBoard())
    expect(result.current.columns).toHaveLength(5)
    expect(result.current.cards.length).toBeGreaterThan(0)
  })

  it('renameColumn updates the column name', () => {
    const { result } = renderHook(() => useBoard())
    act(() => {
      result.current.renameColumn('col-1', 'Backlog')
    })
    expect(result.current.columns.find((c) => c.id === 'col-1')?.name).toBe('Backlog')
  })

  it('addCard appends a card to the correct column', () => {
    const { result } = renderHook(() => useBoard())
    const before = result.current.cards.filter((c) => c.columnId === 'col-1').length
    act(() => {
      result.current.addCard('col-1', 'New task', 'Some details')
    })
    const after = result.current.cards.filter((c) => c.columnId === 'col-1')
    expect(after).toHaveLength(before + 1)
    expect(after[after.length - 1].title).toBe('New task')
  })

  it('deleteCard removes the card', () => {
    const { result } = renderHook(() => useBoard())
    act(() => {
      result.current.deleteCard('card-1')
    })
    expect(result.current.cards.find((c) => c.id === 'card-1')).toBeUndefined()
  })

  it('updateCard changes the title and details', () => {
    const { result } = renderHook(() => useBoard())
    act(() => {
      result.current.updateCard('card-1', 'Updated title', 'Updated details')
    })
    const card = result.current.cards.find((c) => c.id === 'card-1')
    expect(card?.title).toBe('Updated title')
    expect(card?.details).toBe('Updated details')
  })

  it('moveCard changes the card columnId when moving cross-column', () => {
    const { result } = renderHook(() => useBoard())
    act(() => {
      result.current.moveCard('card-1', 'col-2', null)
    })
    expect(result.current.cards.find((c) => c.id === 'card-1')?.columnId).toBe('col-2')
  })

  it('moveCard inserts before the specified card', () => {
    const { result } = renderHook(() => useBoard())
    // card-3 and card-4 are in col-2; move card-1 before card-4
    act(() => {
      result.current.moveCard('card-1', 'col-2', 'card-4')
    })
    const col2Cards = result.current.cards.filter((c) => c.columnId === 'col-2')
    const card1Idx = col2Cards.findIndex((c) => c.id === 'card-1')
    const card4Idx = col2Cards.findIndex((c) => c.id === 'card-4')
    expect(card1Idx).toBeLessThan(card4Idx)
  })
})
