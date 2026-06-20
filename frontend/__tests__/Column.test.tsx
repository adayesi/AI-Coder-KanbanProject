import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { DndContext } from '@dnd-kit/core'
import KanbanColumn from '@/components/Column'
import { Column, Card } from '@/lib/data'

const col: Column = { id: 'col-1', name: 'To Do' }
const cards: Card[] = [
  { id: 'c1', columnId: 'col-1', title: 'Task A', details: '' },
  { id: 'c2', columnId: 'col-1', title: 'Task B', details: 'Some detail' },
]

function renderColumn(overrides = {}) {
  const props = {
    column: col,
    cards,
    onRename: vi.fn(),
    onAddCard: vi.fn(),
    onSelectCard: vi.fn(),
    isDraggingCard: false,
    ...overrides,
  }
  return render(
    <DndContext>
      <KanbanColumn {...props} />
    </DndContext>,
  )
}

describe('KanbanColumn', () => {
  it('renders the column name', () => {
    renderColumn()
    expect(screen.getByText('To Do')).toBeTruthy()
  })

  it('renders all cards', () => {
    renderColumn()
    expect(screen.getByText('Task A')).toBeTruthy()
    expect(screen.getByText('Task B')).toBeTruthy()
  })

  it('shows card count badge', () => {
    renderColumn()
    expect(screen.getByText('2')).toBeTruthy()
  })

  it('switches to input when column name is clicked', () => {
    renderColumn()
    fireEvent.click(screen.getByText('To Do'))
    expect(screen.getByRole('textbox')).toBeTruthy()
  })

  it('calls onRename when input blurs with new name', () => {
    const onRename = vi.fn()
    renderColumn({ onRename })
    fireEvent.click(screen.getByText('To Do'))
    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: 'Backlog' } })
    fireEvent.blur(input)
    expect(onRename).toHaveBeenCalledWith('Backlog')
  })

  it('calls onAddCard when Add card button is clicked', () => {
    const onAddCard = vi.fn()
    renderColumn({ onAddCard })
    fireEvent.click(screen.getByText(/Add card/))
    expect(onAddCard).toHaveBeenCalled()
  })
})
