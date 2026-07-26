// Board detail

import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useParams } from 'react-router-dom'
import { cloneDeep } from 'lodash-es'
import PageLoadingSpinner from '~/components/Loading/PageLoadingSpinner'
import AppBar from '~/components/AppBar/AppBar'
import BoardBar from './BoardBar/BoardBar'
import BoardContent from './BoardContent/BoardContent'
import ActiveCard from '~/components/Modal/ActiveCard/ActiveCard'
import {
  fetchBoardDetailsAPI,
  pushNewMemberToBoard,
  selectCurrentActiveBoard,
  updateCurrentActiveBoard
} from '~/redux/activeBoard/activeBoardSlice'
import {
  moveCardToDifferentColumnAPI,
  updateBoardDetailsAPI,
  updateColumnDetailsAPI
} from '~/apis'
import { selectCurrentUser } from '~/redux/user/userSlice'
import { toast } from 'react-toastify'
import { socketIoInstance } from '~/utils/socketInstance'

const Board = () => {
  const dispatch = useDispatch()
  const board = useSelector(selectCurrentActiveBoard)
  const currentUser = useSelector(selectCurrentUser)
  const { boardId } = useParams()

  // Xác định quyền
  const isBoardOwner = board?.ownerIds?.includes(currentUser?._id)
  const isBoardMember = board?.memberIds?.includes(currentUser?._id) || isBoardOwner

  useEffect(() => {
    const onReceiveInvitationResponse = (invitation) => {
      // Kiểm tra: Nếu người mời đang xem đúng cái bảng vừa được accept lời mời
      if (board && board._id === invitation.boardInvitation.boardId) {
        // 1. Cập nhật trực tiếp thành viên mới vào Redux Store (giao diện tự động render lại thành viên mới)
        dispatch(pushNewMemberToBoard(invitation.invitee))

        // 2. Hiển thị thông báo Toast thành công
        toast.success(`${invitation.invitee?.displayName} accepted your invitation!`, {
          theme: 'colored',
          position: 'bottom-right'
        })
      }
    }
    // Lắng nghe sự kiện phản hồi từ socket server
    socketIoInstance.on('BE_USER_RES_INVITATION', onReceiveInvitationResponse)
    // Huỷ lắng nghe khi người dùng chuyển trang hoặc đóng trang bảng
    return () => {
      socketIoInstance.off('BE_USER_RES_INVITATION', onReceiveInvitationResponse)
    }
  }, [board, dispatch])

  useEffect(() => {
    const promise = dispatch(fetchBoardDetailsAPI(boardId))

    return () => {
      promise.abort()
      dispatch(updateCurrentActiveBoard(null))
    }
  }, [boardId, dispatch])

  // xử lý kéo thả columns
  const moveColumns = async (dndOrderedColumns) => {
    const dndOrderedColumnsIds = dndOrderedColumns.map(column => column._id)
    const newBoard = cloneDeep(board)
    newBoard.columns = dndOrderedColumns
    newBoard.columnOrderIds = dndOrderedColumnsIds
    dispatch(updateCurrentActiveBoard(newBoard))

    await updateBoardDetailsAPI(board._id, { columnOrderIds: dndOrderedColumnsIds })
  }

  // xử lý kéo thả card trong cùng 1 column
  const moveCardInTheSameColumn = async (dndOrderedCards, dndOrderedCardsIds, columnId) => {
    const newBoard = cloneDeep(board)
    const columnToUpdate = newBoard.columns.find(column => column._id === columnId)
    if (columnToUpdate) {
      columnToUpdate.cards = dndOrderedCards
      columnToUpdate.cardOrderIds = dndOrderedCardsIds
    }
    dispatch(updateCurrentActiveBoard(newBoard))
    updateColumnDetailsAPI(columnId, { cardOrderIds: dndOrderedCardsIds })
  }

  // xử lý khi di chuyển card sang column khác
  const moveCardToDifferentColumn = async (currentCardId, oldColumnId, newColumnId, dndOrderedColumns) => {
    const dndOrderedColumnsIds = dndOrderedColumns.map(column => column._id)
    const newBoard = cloneDeep(board)
    newBoard.columns = dndOrderedColumns
    newBoard.columnOrderIds = dndOrderedColumnsIds
    dispatch(updateCurrentActiveBoard(newBoard))

    let oldCardOrderIds = dndOrderedColumns.find(column => column._id === oldColumnId)?.cardOrderIds || []
    if (oldCardOrderIds.length > 0 && oldCardOrderIds[0].includes('placeholder-card')) {
      oldCardOrderIds = []
    }
    moveCardToDifferentColumnAPI({
      currentCardId,
      oldColumnId,
      oldCardOrderIds,
      newColumnId,
      newCardOrderIds: dndOrderedColumns.find(column => column._id === newColumnId)?.cardOrderIds
    })
  }

  if (!board) {
    return <PageLoadingSpinner caption="Loading board..." />
  }

  return (
    <div className="h-screen flex flex-col bg-background overflow-hidden">
      <ActiveCard />
      <AppBar />
      <BoardBar board={board} isBoardOwner={isBoardOwner} isBoardMember={isBoardMember} />
      <BoardContent
        board={board}
        moveColumns={moveColumns}
        moveCardInTheSameColumn={moveCardInTheSameColumn}
        moveCardToDifferentColumn={moveCardToDifferentColumn}
      />
    </div>
  )
}

export default Board