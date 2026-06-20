import { render, screen, fireEvent } from '@testing-library/react'
import { describe, it, expect, vi } from 'vitest'
import { DndContext } from '@dnd-kit/core'
import { SortableContext } from '@dnd-kit/sortable'
import CardItem from '@/components/Card'
import { Card } from '@/lib/data'

const card: Card = {
  id: 'card-1',
  columnId: 'col-1',
  title: 'Design homepage',
  details: 'Create wireframes',
}

function renderCard(overrides = {}) {
  const props = { card, onClick: vi.fn(), ...overrides }
  return render(
    <DndContext>
      <SortableContext items={[card.id]}>
        <CardItem {...props} />
      </SortableContext>
    </DndContext>,
  )
}

describe('CardItem', () => {
  it('renders the card title', () => {
    renderCard()
    expect(screen.getByText('Design homepage')).toBeTruthy()
  })

  it('renders the card details', () => {
    renderCard()
    expect(screen.getByText('Create wireframes')).toBeTruthy()
  })

  it('calls onClick when clicked', () => {
    const onClick = vi.fn()
    renderCard({ onClick })
    fireEvent.click(screen.getByText('Design homepage'))
    expect(onClick).toHaveBeenCalled()
  })

  it('renders without details when details is empty', () => {
    renderCard({ card: { ...card, details: '' } })
    expect(screen.getByText('Design homepage')).toBeTruthy()
    expect(screen.queryByText('Create wireframes')).toBeNull()
  })
})
