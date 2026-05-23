/* eslint-disable no-console */
import { useEffect } from 'react'
import Container from '@mui/material/Container'
import AppBar from '~/components/AppBar/AppBar'
import BoardBar from './BoardBar/BoardBar'
import BoardContent from './BoardContent/BoardContent'
// import { mockData } from '~/apis/mock-data'
import {
  moveCardToDifferentColumnAPI,
  updateBoardDetailsAPI,
  updateColumnDetailsAPI
} from '~/apis'
import { cloneDeep } from 'lodash'
// import { mapOrder } from '~/utils/sort'
//redux
import {
  fetchBoarDetailsAPI,
  updateCurrentActiveBoard,
  selectCurrentActiveBoard
} from '~/redux/activeBoard/activeBoardSlice'
import { useDispatch, useSelector } from 'react-redux'
// routerDom
import { useParams } from 'react-router-dom'
import PageLoadingSpinner from '~/components/Loading/PageLoadingSpinner'
import ActiveCard from '~/components/Modal/ActiveCard/ActiveCard'

function Board() {
  const dispatch = useDispatch()
  const board = useSelector(selectCurrentActiveBoard)
  // const [board, setBoard] = useState(null)

  const { boardId } = useParams()

  useEffect(() => {
    //call api
    const promise = dispatch(fetchBoarDetailsAPI(boardId))
    // fix cái vụ bị flickering khi mà ko xóa dữ liệu activeBoard mà đã truy cập vào board khác, dẫn đến việc dữ liệu cũ vẫn còn tồn tại trong thời gian chờ api trả về
    return () => {
      promise.abort()
      dispatch(updateCurrentActiveBoard(null))
    }
  }, [dispatch, boardId])


  // xử lý kéo thả columns
  const moveColumns = async (dndOrderedColumns) => {
    const dndOrderedColumnsIds = dndOrderedColumns.map(column => column._id)
    // update state board
    const newBoard = cloneDeep(board)
    newBoard.columns = dndOrderedColumns
    newBoard.columnOrderIds = dndOrderedColumnsIds
    dispatch(updateCurrentActiveBoard(newBoard))

    // call api
    await updateBoardDetailsAPI(board._id, { columnOrderIds: dndOrderedColumnsIds })
  }

  // xử lý kéo thả card trong cùng 1 column ta chỉ cần update cardOrderIds của column đó
  const moveCardInTheSameColumn = async (dndOrderedCards, dndOrderedCardsIds, columnId) => {
    // update state board
    const newBoard = cloneDeep(board)
    const columnToUpdate = newBoard.columns.find(column => column._id === columnId)
    if (columnToUpdate) {
      columnToUpdate.cards = dndOrderedCards
      columnToUpdate.cardOrderIds = dndOrderedCardsIds
    }
    dispatch(updateCurrentActiveBoard(newBoard))
    // call api
    updateColumnDetailsAPI(columnId, { cardOrderIds: dndOrderedCardsIds })
  }

  /**
   * Khi di chuyển card sang column khác
   * B1: update cardOrderIds của column ban đầu => xóa cardId của cái card vừa kéo đi
   * B2: update cardOrderIds của column đích => thêm cardId của cái card vừa kéo đến vào column đích
   * B3: update lại columnId của cái card vừa kéo đó thành column đích
   */
  const moveCardToDifferentColumn = async (currentCardId, oldColumnId, newColumnId, dndOrderedColumns) => {
    console.log('🚀 ~ moveCardToDifferentColumn ~ dndOrderedColumns:', dndOrderedColumns)
    // update state board
    const dndOrderedColumnsIds = dndOrderedColumns.map(column => column._id)
    const newBoard = cloneDeep(board)
    newBoard.columns = dndOrderedColumns
    newBoard.columnOrderIds = dndOrderedColumnsIds
    dispatch(updateCurrentActiveBoard(newBoard))

    // call api
    let oldCardOrderIds = dndOrderedColumns.find(column => column._id === oldColumnId)?.cardOrderIds
    if (oldCardOrderIds[0].includes('placeholder-card')) {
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
    <Container disableGutters maxWidth={false} sx={{ height: '100vh' }}>
      {/* Model active card, check đóng/mở dựa theo điều kiện của biến isShowModalActiveCard trong redux */}
      <ActiveCard />
      <AppBar />
      <BoardBar board={board} />
      <BoardContent
        board={board}

        moveColumns={moveColumns}
        moveCardInTheSameColumn={moveCardInTheSameColumn}
        moveCardToDifferentColumn={moveCardToDifferentColumn}

      />
    </Container>
  )
}

export default Board