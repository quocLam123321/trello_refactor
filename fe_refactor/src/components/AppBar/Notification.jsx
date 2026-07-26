import { useEffect, useState } from 'react'
import { format } from 'date-fns'
import { Bell, UserPlus, Check, X } from 'lucide-react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import {
  addNotification,
  fetchInvitationsAPI,
  selectCurrentNotifications,
  updateBoardInvitationAPI
} from '~/redux/notifications/notificationsSlice'
import { socketIoInstance } from '~/utils/socketInstance'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { Button } from '~/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '~/components/ui/dropdown-menu'

const BOARD_INVITATION_STATUS = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED'
}

export default function Notification() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const currentUser = useSelector(selectCurrentUser)
  const notifications = useSelector(selectCurrentNotifications)
  const [isReadNotification, setIsReadNotification] = useState(false)

  useEffect(() => {
    if (currentUser?._id) {
      dispatch(fetchInvitationsAPI())

      // Định nghĩa hàm báo cho Server biết để xếp phòng riêng
      const handleJoinRoom = () => {
        socketIoInstance.emit('FE_USER_JOIN_ROOM', currentUser._id)
      }
      // Thực hiện nhận phòng ngay lập tức khi load trang
      handleJoinRoom()

      // Lắng nghe sự kiện kết nối lại (reconnect) để nhận lại phòng cũ
      socketIoInstance.on('connect', handleJoinRoom)

      const onReceiveNewInvitation = (invitation) => {
        dispatch(addNotification(invitation))
        setIsReadNotification(true)
      }

      socketIoInstance.on('BE_USER_INVITED_TO_BOARD', onReceiveNewInvitation)

      return () => {
        socketIoInstance.off('connect', handleJoinRoom)
        socketIoInstance.off('BE_USER_INVITED_TO_BOARD', onReceiveNewInvitation)
      }
    }
  }, [dispatch, currentUser?._id])

  const handleUpdateBoardInvitation = (status, invitationId) => {
    dispatch(updateBoardInvitationAPI({ invitationId, status }))
      .then((res) => {
        const updatedInvitation = res.payload
        if (updatedInvitation?.boardInvitation?.status === BOARD_INVITATION_STATUS.ACCEPTED) {
          navigate(`/boards/${updatedInvitation?.boardInvitation?.boardId}`)
        }
        // BẮN SỰ KIỆN SOCKET BÁO CHO NGƯỜI MỜI (Inviter)
        socketIoInstance.emit('FE_USER_RES_INVITATION', updatedInvitation)
      })
  }

  // Check if there are any unread or pending notifications to show the red dot
  const hasUnread = isReadNotification || (notifications && notifications.some(n => n.boardInvitation?.status === BOARD_INVITATION_STATUS.PENDING))

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          onClick={() => setIsReadNotification(false)}
          className="relative text-slate-300 hover:text-white hover:bg-slate-800 rounded-full h-8 w-8 cursor-pointer flex items-center justify-center outline-none transition-all duration-200"
        >
          <Bell className={`h-5 w-5 transition-all ${hasUnread ? 'text-yellow-400' : 'text-slate-300'}`} />
          {hasUnread && (
            <span className="absolute top-1.5 right-1.5 h-1.5 w-1.5 rounded-full bg-rose-500 ring-[1.5px] ring-slate-900 animate-pulse" />
          )}
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        className="w-80 mt-1 bg-slate-900 border-slate-800 text-slate-200 p-2 shadow-xl rounded-xl"
        align="end"
      >
        <DropdownMenuLabel className="font-semibold text-slate-200 text-sm px-2 py-1.5">
          Notifications
        </DropdownMenuLabel>
        <DropdownMenuSeparator className="bg-slate-800" />

        <div className="max-h-80 overflow-y-auto space-y-1.5 py-1">
          {!notifications || notifications.length === 0 ? (
            <div className="px-3 py-4 text-center text-xs text-slate-400">
              You do not have any new notifications.
            </div>
          ) : (
            notifications.map((notification, index) => (
              <div key={notification._id || index} className="flex flex-col gap-1.5 p-2 rounded-md hover:bg-slate-800/60 transition-colors">
                <div className="flex gap-2 text-xs leading-relaxed">
                  <div className="mt-0.5 shrink-0 text-indigo-400">
                    <UserPlus className="h-4 w-4" />
                  </div>
                  <div>
                    <span className="font-semibold text-slate-100">{notification?.inviter?.displayName}</span>
                    {' invited you to join the board '}
                    <span className="font-semibold text-slate-100">{notification?.board?.title}</span>
                  </div>
                </div>

                {notification?.boardInvitation?.status === BOARD_INVITATION_STATUS.PENDING && (
                  <div className="flex gap-2 justify-end mt-1">
                    <Button
                      size="xs"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white gap-1 cursor-pointer h-7 text-xs rounded-lg font-medium"
                      onClick={() => handleUpdateBoardInvitation(BOARD_INVITATION_STATUS.ACCEPTED, notification._id)}
                    >
                      <Check className="h-3 w-3" /> Accept
                    </Button>
                    <Button
                      size="xs"
                      variant="destructive"
                      className="gap-1 cursor-pointer h-7 text-xs rounded-lg font-medium"
                      onClick={() => handleUpdateBoardInvitation(BOARD_INVITATION_STATUS.REJECTED, notification._id)}
                    >
                      <X className="h-3 w-3" /> Reject
                    </Button>
                  </div>
                )}

                {notification?.boardInvitation?.status !== BOARD_INVITATION_STATUS.PENDING && (
                  <div className="flex justify-end text-[10px] font-medium mt-1">
                    {notification?.boardInvitation?.status === BOARD_INVITATION_STATUS.ACCEPTED ? (
                      <span className="text-emerald-400 bg-emerald-500/10 px-1.5 py-0.5 rounded border border-emerald-500/20">Accepted</span>
                    ) : (
                      <span className="text-red-400 bg-red-500/10 px-1.5 py-0.5 rounded border border-red-500/20">Rejected</span>
                    )}
                  </div>
                )}

                <div className="text-[10px] text-slate-400 text-right">
                  {notification?.createdAt && format(new Date(notification.createdAt), 'dd/MM/yyyy HH:mm')}
                </div>
              </div>
            ))
          )}
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}