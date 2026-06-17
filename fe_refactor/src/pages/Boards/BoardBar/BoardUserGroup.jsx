import { useState } from 'react'
import { Avatar, AvatarImage, AvatarFallback } from '~/components/ui/avatar'
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover'
import { Tooltip, TooltipTrigger, TooltipContent } from '~/components/ui/tooltip'

function BoardUserGroup({ boardUsers = [], limit = 3 }) {
  const [openPopover, setOpenPopover] = useState(false)

  return (
    <div className="flex items-center gap-1">
      {/* Hiển thị giới hạn số lượng user theo số limit */}
      {boardUsers.map((user, index) => {
        if (index < limit) {
          return (
            <Tooltip key={user._id || index}>
              <TooltipTrigger asChild>
                <div>
                  <Avatar className="h-[34px] w-[34px] cursor-pointer hover:brightness-110 transition-all border border-slate-800">
                    <AvatarImage src={user?.avatar?.url || user?.avatar} />
                    <AvatarFallback className="bg-indigo-600 text-white text-xs font-semibold">
                      {user?.displayName?.charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                </div>
              </TooltipTrigger>
              <TooltipContent>{user?.displayName || 'Board member'}</TooltipContent>
            </Tooltip>
          )
        }
        return null
      })}

      {/* Nếu số lượng users nhiều hơn limit thì hiện thêm +number */}
      {boardUsers.length > limit && (
        <Popover open={openPopover} onOpenChange={setOpenPopover}>
          <Tooltip>
            <TooltipTrigger asChild>
              <div className="w-fit">
                <PopoverTrigger asChild>
                  <button
                    className="h-[34px] w-[34px] cursor-pointer flex items-center justify-center text-xs font-semibold rounded-full text-slate-200 bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700/60 transition-all duration-200 outline-none focus:ring-1 focus:ring-slate-300"
                  >
                    +{boardUsers.length - limit}
                  </button>
                </PopoverTrigger>
              </div>
            </TooltipTrigger>
            <TooltipContent>Show all members</TooltipContent>
          </Tooltip>
          <PopoverContent className="w-60 bg-slate-900 border-slate-800 text-slate-200 p-3 shadow-xl rounded-xl" align="start">
            <div className="text-xs font-semibold text-slate-200 mb-2 px-1">Board Members ({boardUsers.length})</div>
            <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto">
              {boardUsers.map((user, index) => (
                <Tooltip key={user._id || index}>
                  <TooltipTrigger asChild>
                    <div>
                      <Avatar className="h-[34px] w-[34px] cursor-pointer border border-slate-800">
                        <AvatarImage src={user?.avatar?.url || user?.avatar} />
                        <AvatarFallback className="bg-indigo-600 text-white text-xs font-semibold">
                          {user?.displayName?.charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  </TooltipTrigger>
                  <TooltipContent>{user?.displayName}</TooltipContent>
                </Tooltip>
              ))}
            </div>
          </PopoverContent>
        </Popover>
      )}
    </div>
  )
}

export default BoardUserGroup
