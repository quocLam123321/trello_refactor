import Card from './Card/Card'
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'

function ListCards({ cards }) {
  return (
    <SortableContext items={cards?.map(card => card._id) || []} strategy={verticalListSortingStrategy}>
      <div className="flex-1 overflow-y-auto flex flex-col gap-2.5 pr-0.5 max-h-[calc(100vh-264px)]">
        {cards?.map(card => (
          <Card key={card._id} card={card} />
        ))}
      </div>
    </SortableContext>
  )
}

export default ListCards
