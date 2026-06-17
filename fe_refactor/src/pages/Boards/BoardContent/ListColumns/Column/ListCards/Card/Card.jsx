import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { useDispatch } from 'react-redux'
import { showModalActiveCard, updateCurrentActiveCard } from '~/redux/activeCard/activeCardSlice'
import { Users, MessageSquare, Paperclip } from 'lucide-react'

import { Tooltip, TooltipTrigger, TooltipContent } from '~/components/ui/tooltip'
import { optimizeCloudinaryUrl } from '~/utils/formatters'

function Card({ card }) {
  const dispatch = useDispatch()

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: card._id,
    data: { ...card }
  })

  const dndKitCardStyle = {
    transform: CSS.Translate.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : undefined,
    border: isDragging ? '2px solid #6366f1' : undefined
  }

  const conditionShowCardActions = () => {
    return !!card?.memberIds?.length || !!card?.comments?.length || !!card?.attachments?.length
  }

  const setActiveCardToRedux = () => {
    dispatch(updateCurrentActiveCard(card))
    dispatch(showModalActiveCard())
  }

  if (card?.FE_placeholderCard) {
    return <div ref={setNodeRef} style={dndKitCardStyle} className="hidden" />
  }

  const iconBtnClass = 'flex items-center gap-1.5 text-slate-400 hover:text-slate-200 text-xs font-semibold px-1 py-0.5 transition-colors duration-150'

  return (
    <div
      ref={setNodeRef}
      style={dndKitCardStyle}
      {...attributes}
      {...listeners}
      onClick={setActiveCardToRedux}
      className="bg-slate-800/90 hover:bg-slate-800 border border-slate-700/50 hover:border-indigo-500/80 dark:hover:border-indigo-500/80 rounded-xl shadow-md cursor-pointer p-0 overflow-hidden select-none transition-all duration-200 flex flex-col gap-1 min-h-[36px] shrink-0"
    >
      {card?.cover?.url && (
        <img
          src={optimizeCloudinaryUrl(card.cover.url, 500)}
          alt={card?.title}
          className="w-full h-32 object-cover pointer-events-none border-b border-white/[0.05]"
        />
      )}

      <div className="p-3 pb-2.5 flex flex-col gap-1.5">
        <h4 className="text-slate-200 text-sm font-semibold leading-relaxed break-words tracking-wide">
          {card?.title}
        </h4>

        {conditionShowCardActions() && (
          <div className="flex items-center gap-3.5 mt-1.5 flex-wrap">
            {!!card?.memberIds?.length && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className={iconBtnClass}>
                    <Users className="h-3.5 w-3.5" />
                    <span>{card?.memberIds?.length}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>Members</TooltipContent>
              </Tooltip>
            )}
            {!!card?.comments?.length && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className={iconBtnClass}>
                    <MessageSquare className="h-3.5 w-3.5" />
                    <span>{card?.comments?.length}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>Comments</TooltipContent>
              </Tooltip>
            )}
            {!!card?.attachments?.length && (
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className={iconBtnClass}>
                    <Paperclip className="h-3.5 w-3.5" />
                    <span>{card?.attachments?.length}</span>
                  </div>
                </TooltipTrigger>
                <TooltipContent>Attachments</TooltipContent>
              </Tooltip>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default Card
