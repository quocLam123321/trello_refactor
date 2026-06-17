import { useState } from 'react'
import { useSelector } from 'react-redux'
import { selectCurrentActiveBoard } from '~/redux/activeBoard/activeBoardSlice'
import { CARD_MEMBER_ACTIONS } from '~/utils/constants'
import { Avatar, AvatarImage, AvatarFallback } from '~/components/ui/avatar'
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover'
import { Plus, Check } from 'lucide-react'

import { Tooltip, TooltipTrigger, TooltipContent } from '~/components/ui/tooltip'

function CardUserGroup({ cardMemberIds = [], onUpdateCardMembers }) {
  const [openPopover, setOpenPopover] = useState(false)
  const board = useSelector(selectCurrentActiveBoard)

  // Get members belonging to this card (filter board users)
  const FE_CardMembers = cardMemberIds
    .map(memberId => board?.FE_allUsers?.find(user => user._id === memberId))
    .filter(Boolean)

  const handleUpdateCardMembers = (user) => {
    const incomingMemberInfo = {
      userId: user._id,
      action: cardMemberIds.includes(user._id) ? CARD_MEMBER_ACTIONS.REMOVE : CARD_MEMBER_ACTIONS.ADD
    }
    onUpdateCardMembers(incomingMemberInfo)
  }

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {/* Display members assigned to the card */}
      {FE_CardMembers.map((user, index) => (
        <Tooltip key={user._id || index}>
          <TooltipTrigger asChild>
            <div>
              <Avatar className="h-[34px] w-[34px] border border-slate-800/80 cursor-pointer">
                <AvatarImage src={user?.avatar?.url || user?.avatar} />
                <AvatarFallback className="bg-blue-600 text-white text-xs font-semibold">
                  {user?.displayName?.charAt(0).toUpperCase()}
                </AvatarFallback>
              </Avatar>
            </div>
          </TooltipTrigger>
          <TooltipContent>{user?.displayName}</TooltipContent>
        </Tooltip>
      ))}

      {/* Button to open Popover to add/remove card members */}
      <Popover open={openPopover} onOpenChange={setOpenPopover} modal={false}>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="w-fit">
              <PopoverTrigger asChild>
                <button
                  className="h-[34px] w-[34px] rounded-full flex items-center justify-center bg-slate-200 hover:bg-[#e9f2ff] text-slate-800 hover:text-blue-600 dark:bg-[#2f3542] dark:hover:bg-[#90caf9] dark:text-[#90caf9] dark:hover:text-slate-900 border border-slate-800/80 transition-colors cursor-pointer outline-none focus:ring-1 focus:ring-slate-300"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </PopoverTrigger>
            </div>
          </TooltipTrigger>
          <TooltipContent>Add or remove members</TooltipContent>
        </Tooltip>

        <PopoverContent
          className="w-64 bg-slate-900 border border-slate-800/80 p-3 text-slate-200 shadow-2xl rounded-xl"
          align="start"
          portalled={false}
        >
          <div className="text-xs font-semibold text-slate-200 mb-2 px-1">
            Card Members
          </div>
          <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto">
            {board?.FE_allUsers?.map((user, index) => {
              const isAssigned = cardMemberIds.includes(user._id)
              return (
                <button
                  type="button"
                  key={user._id || index}
                  onClick={() => handleUpdateCardMembers(user)}
                  className="flex items-center justify-between p-1.5 rounded hover:bg-slate-800/60 transition-colors cursor-pointer w-full text-left outline-none"
                >
                  <div className="flex items-center gap-2">
                    <Avatar className="h-[30px] w-[30px]">
                      <AvatarImage src={user?.avatar?.url || user?.avatar} />
                      <AvatarFallback className="bg-blue-600 text-white text-[10px] font-semibold">
                        {user?.displayName?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="text-xs font-medium text-slate-200 truncate max-w-[150px]">
                      {user?.displayName}
                    </span>
                  </div>
                  {isAssigned && (
                    <div className="h-5 w-5 bg-emerald-500/10 text-emerald-500 rounded-full flex items-center justify-center border border-emerald-500/20">
                      <Check className="h-3.5 w-3.5" />
                    </div>
                  )}
                </button>
              )
            })}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  )
}

export default CardUserGroup
