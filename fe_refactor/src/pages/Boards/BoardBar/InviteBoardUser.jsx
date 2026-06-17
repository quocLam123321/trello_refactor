import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { UserPlus } from 'lucide-react'
import { Popover, PopoverContent, PopoverTrigger } from '~/components/ui/popover'
import { Button } from '~/components/ui/button'
import { Input } from '~/components/ui/input'
import { FieldErrorAlert } from '~/components/FieldErrorAlert'
import { inviteUserToBoardAPI } from '~/apis'
import { socketIoInstance } from '~/utils/socketInstance'
import { EMAIL_RULE, FIELD_REQUIRED_MESSAGE, EMAIL_RULE_MESSAGE } from '~/utils/validators'

import { Tooltip, TooltipTrigger, TooltipContent } from '~/components/ui/tooltip'

function InviteBoardUser({ boardId }) {
  const [openPopover, setOpenPopover] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting }
  } = useForm()

  const submitInviteUserToBoard = (data) => {
    const { inviteeEmail } = data
    inviteUserToBoardAPI({ inviteeEmail, boardId })
      .then((invitation) => {
        setValue('inviteeEmail', null)
        setOpenPopover(false)
        socketIoInstance.emit('FE_USER_INVITED_TO_BOARD', invitation)
      })
  }

  return (
    <div>
      <Popover open={openPopover} onOpenChange={setOpenPopover}>
        <Tooltip>
          <TooltipTrigger asChild>
            <div className="w-fit">
              <PopoverTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="text-slate-200 hover:text-white border-slate-700 bg-slate-800/60 hover:bg-slate-800 gap-1.5 cursor-pointer h-8.5 rounded-lg transition-all duration-200"
                >
                  <UserPlus className="h-4 w-4 text-indigo-400" />
                  <span>Invite</span>
                </Button>
              </PopoverTrigger>
            </div>
          </TooltipTrigger>
          <TooltipContent>Invite user to this board!</TooltipContent>
        </Tooltip>

        <PopoverContent
          className="w-80 bg-slate-900 border-slate-800 text-slate-200 p-4 shadow-xl rounded-xl"
          align="end"
        >
          <form onSubmit={handleSubmit(submitInviteUserToBoard)}>
            <div className="flex flex-col gap-4">
              <div className="font-semibold text-slate-200 text-sm">
                Invite User To This Board!
              </div>
              <div className="flex flex-col gap-1.5">
                <Input
                  autoFocus
                  id="inviteeEmail"
                  placeholder="Enter email to invite..."
                  type="text"
                  className="bg-slate-800 border-slate-700 text-slate-100 text-xs h-9 focus-visible:border-indigo-500 focus-visible:ring-0 placeholder:text-slate-500 rounded-lg"
                  {...register('inviteeEmail', {
                    required: FIELD_REQUIRED_MESSAGE,
                    pattern: { value: EMAIL_RULE, message: EMAIL_RULE_MESSAGE }
                  })}
                />
                {errors.inviteeEmail && (
                  <FieldErrorAlert errorMessage={errors.inviteeEmail.message} />
                )}
              </div>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  size="sm"
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-semibold cursor-pointer h-8 text-xs rounded-lg transition-all duration-200"
                  disabled={isSubmitting}
                >
                  Invite
                </Button>
              </div>
            </div>
          </form>
        </PopoverContent>
      </Popover>
    </div>
  )
}

export default InviteBoardUser
