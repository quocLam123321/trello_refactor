import { format } from 'date-fns'
import { useSelector } from 'react-redux'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { Avatar, AvatarImage, AvatarFallback } from '~/components/ui/avatar'
import { Textarea } from '~/components/ui/textarea'
import { Tooltip, TooltipTrigger, TooltipContent } from '~/components/ui/tooltip'

import { Lock } from 'lucide-react'

function CardActivitySection({ cardComments = [], onAddCardComment, isCardMember }) {
  const currentUser = useSelector(selectCurrentUser)

  const handleAddCardComment = (event) => {
    if (!isCardMember) return
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      const content = event.target.value.trim()
      if (!content) return

      const commentToAdd = {
        userAvatar: currentUser?.avatar?.url || currentUser?.avatar,
        userDisplayName: currentUser?.displayName,
        content
      }

      onAddCardComment(commentToAdd).then(() => {
        event.target.value = ''
      })
    }
  }

  return (
    <div className="mt-4 flex flex-col gap-4">
      {/* Input box to add a comment */}
      {isCardMember ? (
        <div className="flex gap-3 items-start">
          <Avatar className="h-9 w-9 border border-slate-800 shrink-0">
            <AvatarImage src={currentUser?.avatar?.url || currentUser?.avatar} />
            <AvatarFallback className="bg-blue-600 text-white text-xs font-semibold">
              {currentUser?.displayName?.charAt(0).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <Textarea
            placeholder="Write a comment... (Enter to send)"
            className="bg-transparent border-slate-800 text-slate-200 text-xs placeholder:text-slate-500 focus-visible:ring-0 focus-visible:border-blue-500 min-h-[50px] resize-y py-2.5"
            onKeyDown={handleAddCardComment}
          />
        </div>
      ) : (
        <div className="flex items-center gap-2.5 bg-slate-900/50 border border-slate-800/80 px-4 py-3 rounded-lg text-slate-400 text-xs font-medium backdrop-blur-xs select-none">
          <Lock className="h-4 w-4 text-slate-500 shrink-0" />
          <span>You must join this card to write comments.</span>
        </div>
      )}

      {/* Comments List */}
      <div className="flex flex-col gap-3 mt-2">
        {cardComments.length === 0 ? (
          <div className="pl-12 text-sm text-slate-400 italic">
            No activity found!
          </div>
        ) : (
          cardComments.map((comment, index) => (
            <div key={comment.commentedAt || index} className="flex gap-3 items-start">
              <Tooltip>
                <TooltipTrigger asChild>
                  <div>
                    <Avatar className="h-9 w-9 border border-slate-800">
                      <AvatarImage src={comment?.userAvatar?.url || comment?.userAvatar} />
                      <AvatarFallback className="bg-blue-600 text-white text-xs font-semibold">
                        {comment?.userDisplayName?.charAt(0).toUpperCase() || 'U'}
                      </AvatarFallback>
                    </Avatar>
                  </div>
                </TooltipTrigger>
                <TooltipContent>{comment?.userDisplayName || 'User'}</TooltipContent>
              </Tooltip>
              <div className="flex flex-col gap-1 w-full">
                <div className="flex items-baseline gap-2">
                  <span className="text-xs font-bold text-slate-200">
                    {comment?.userDisplayName}
                  </span>
                  <span className="text-[10px] text-slate-400">
                    {comment?.commentedAt && format(new Date(comment.commentedAt), 'dd/MM/yyyy HH:mm')}
                  </span>
                </div>
                <div className="bg-slate-950/40 dark:bg-background border border-slate-800/80 p-2.5 rounded-md text-xs text-slate-300 break-words max-w-full shadow-xs">
                  {comment?.content}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default CardActivitySection
