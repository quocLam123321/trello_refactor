import Card from './Card/Card'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'

function ListCards({ cards }) {
  return (
    <SortableContext items={cards?.map(card => card._id) || []} strategy={verticalListSortingStrategy}>
      <div style={{ maxHeight: 'var(--trello-card-list-max-height)' }} className="flex-1 min-h-0 flex flex-col gap-2.5 mx-[5px] px-[5px] trello-scrollbar overflow-y-auto overflow-x-hidden">
        {cards?.map(card => (
          <Card key={card._id} card={card} />
        ))}
      </div>
    </SortableContext>
  )
}

export default ListCards
