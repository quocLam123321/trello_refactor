import { capitalizeFirstLetter } from '~/utils/formatters'
import { LayoutDashboard, Globe, Lock, Cloud, Zap, Filter } from 'lucide-react'
import BoardUserGroup from './BoardUserGroup'
import InviteBoardUser from './InviteBoardUser'

import { Tooltip, TooltipTrigger, TooltipContent } from '~/components/ui/tooltip'

function BoardBar({ board, isBoardOwner }) {
  const isPublic = board?.type === 'public'

  const chipClass = 'flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-slate-800/60 text-slate-200 border border-slate-700/30 hover:bg-slate-800 hover:text-white hover:border-slate-700/60 transition-all duration-200 select-none cursor-pointer'

  return (
    <div style={{ height: 'var(--trello-board-bar-height)' }} className="w-full bg-slate-900/80 backdrop-blur-md border-b border-slate-800/80 flex items-center justify-between px-4 gap-4 overflow-x-auto select-none">
      {/* Cụm trái: Tên bảng, trạng thái public/private, drive, automation, filter */}
      <div className="flex items-center gap-3 shrink-0">
        <Tooltip>
          <TooltipTrigger asChild>
            <div className={chipClass}>
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>{board?.title}</span>
            </div>
          </TooltipTrigger>
          <TooltipContent>{board?.description || 'Board Title'}</TooltipContent>
        </Tooltip>

        <div className={chipClass}>
          {isPublic ? <Globe className="h-3.5 w-3.5 text-emerald-400" /> : <Lock className="h-3.5 w-3.5 text-amber-500" />}
          <span>{capitalizeFirstLetter(board?.type || 'private')}</span>
        </div>

        <div className={chipClass}>
          <Cloud className="h-3.5 w-3.5" />
          <span>Add To Google Drive</span>
        </div>

        <div className={chipClass}>
          <Zap className="h-3.5 w-3.5" />
          <span>Automation</span>
        </div>

        <div className={chipClass}>
          <Filter className="h-3.5 w-3.5" />
          <span>Filters</span>
        </div>
      </div>

      {/* Cụm phải: Mời thành viên, Avatar Group */}
      <div className="flex items-center gap-3 shrink-0">
        {isBoardOwner && <InviteBoardUser boardId={board?._id} />}
        <BoardUserGroup board={board} isBoardOwner={isBoardOwner} />
      </div>
    </div>
  )
}

export default BoardBar
