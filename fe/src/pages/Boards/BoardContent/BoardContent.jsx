
import Box from '@mui/material/Box'
import ListColumns from './ListColumns/ListColumns'

import Column from './ListColumns/Column/Column'
import CardDetail from './ListColumns/Column/ListCards/CardDetail/CardDetail'

import {
  DndContext,
  // PointerSensor,
  // MouseSensor,
  // TouchSensor,
  useSensor,
  useSensors,
  DragOverlay,
  defaultDropAnimationSideEffects,
  closestCorners,
  pointerWithin,
  getFirstCollision
} from '@dnd-kit/core'
import { arrayMove } from '@dnd-kit/sortable'
import { useCallback, useEffect, useRef, useState } from 'react'
import { cloneDeep, isEmpty } from 'lodash'
import { generatePlaceholderCard } from '~/utils/formatters'
import { MouseSensor, TouchSensor } from '~/customLibs/DndKitSensors'

const ACTIVE_DRAG_ITEM_TYPE = {
  COLUMN: 'ACTIVE_DRAG_ITEM_TYPE_COLUMN',
  CARD: 'ACTIVE_DRAG_ITEM_TYPE_CARD'
}


function BoardContent({
  board,
  moveColumns,
  moveCardInTheSameColumn,
  moveCardToDifferentColumn
}) {
  // nếu dùng pointerSensor mặc định thì phải kết hợp với thuộc tính CSS touchAction: 'none': ở những phần tử kéo thả - nhưng vẫn còn bug
  // const pointerSensor = useSensor(PointerSensor, { activationConstraint: { distance: 10 } })

  // yêu cầu chuột di chuyển 10px thì mới kick hoạt event, tránh trường hợp dù chỉ click cũng kích hoạt event handleDragEnd
  const mouseSensor = useSensor(MouseSensor, { activationConstraint: { distance: 10 } })

  // nhấn giữ 250ms và dung sai của cảm ứng là 5px thì mới kích hoạt cảm ứng
  const touchSensor = useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance:5 } })

  // const mySensors = useSensors(pointerSensor)
  const mySensors = useSensors(mouseSensor, touchSensor)

  const [orderedColumnsSate, setOrderedColumnsSate] = useState([])

  // cùng một thời điểm chỉ có 1 phần tử được kéo (column hoặc card)
  const [activeDragItemId, setActiveDragItemId] = useState(null)
  const [activeDragItemType, setActiveDragItemType] = useState(null)
  const [activeDragItemData, setActiveDragItemData] = useState(null)
  const [oldColumnWhenDraggingCard, setOldColumnWhenDraggingCard] = useState(null)

  // điểm va chạm cuối cùng trước đó (xử lý thuật toán va chạm)
  const lastOverId = useRef(null)

  useEffect(() => {
    // columns đã được sort ở thằng component cha rồi
    setOrderedColumnsSate(board.columns)
  }, [board])

  const findColumnByCardId = cardId => orderedColumnsSate.find(column => column?.cards?.map(card => card._id)?.includes(cardId))

  // Function chung: update state trong trường hợp di chuyển card giữa các column khác nhau
  const moveCardBetweenDifferentColumn = (
    activeColumn,
    overColumn,
    activeDraggingCardId,
    activeDraggingCardData,
    overCardId,
    active,
    over,
    triggerFrom
  ) => {
    setOrderedColumnsSate(prevColumns => {
      // tìm vị trí index của overCard trong column đích (nơi activeCard đang kéo sắp được thả)
      const overCardIndex = overColumn?.cards?.findIndex(card => card._id === overCardId)
      // console.log('overCardIndex: ', overCardIndex)

      // logic tinh toán cardIndex mới (trên hoặc dưới overCard) lấy chuẩn ra từ code của thư viện
      let newCardIndex
      const isBelowOverItem = active.rect.current.translated && active.rect.current.translated.top > over.rect.top + over.rect.height
      const modifier = isBelowOverItem ? 1 : 0
      newCardIndex = overCardIndex >= 0 ? overCardIndex + modifier : overColumn?.cards?.length + 1
      // console.log('newCardIndex: ', newCardIndex)
      // console.log('isBelowOverItem: ', isBelowOverItem)
      // console.log('modifier: ', modifier)
      // clone mảng orderedColumnsSate cũ ra một cái mới để xử lý data rồi return - cập nhật lại orderedColumnsSate mới
      const nextColumns = cloneDeep(prevColumns)
      const nextActiveColumn = nextColumns.find(column => column._id === activeColumn._id)
      const nextOverColumn = nextColumns.find(column => column._id === overColumn._id)
      if (nextActiveColumn) {
        // xóa card khỏi column active (cũng có thể hiểu là column cũ, cái lúc mà kéo card ra khỏi nó để sang column khác)
        nextActiveColumn.cards = nextActiveColumn.cards.filter(card => card._id !== activeDraggingCardId)
        // thêm placeholderCard vào column active nếu kéo hết card đi
        if (isEmpty(nextActiveColumn.cards)) {
          // console.log('card cuối cùng bị kéo đi')
          nextActiveColumn.cards = [generatePlaceholderCard(nextActiveColumn)]
        }
        // cập nhật lại cardOrderIds cho chuẩn data
        nextActiveColumn.cardOrderIds = nextActiveColumn.cards.map(card => card._id)
      }

      if (nextOverColumn) {
        // kiểm tra xem card cần kéo có tồn tại ở overColumn hay không, nếu có thì xóa nó trước
        nextOverColumn.cards = nextOverColumn.cards.filter(card => card._id !== activeDraggingCardId)
        // đối với trường hợp dragEnd thì phải cập nhật lại chuẩn dữ liệu columnId trong card sau khi kéo card giữ 2 column khác nhau
        const rebuild_activeDraggingCarData = {
          ...activeDraggingCardData,
          columnId: nextOverColumn._id
        }
        // console.log('rebuild_activeDraggingCarData: ', rebuild_activeDraggingCarData)
        // thêm card đang kéo vào overColumn theo vị trí index mới
        nextOverColumn.cards = nextOverColumn.cards.toSpliced(newCardIndex, 0, rebuild_activeDraggingCarData)
        // xóa cái placeholderCard nếu nó đang tồn tại
        nextOverColumn.cards = nextOverColumn.cards.filter(card => !card.FE_placeholderCard)
        // cập nhật lại cardOrderIds cho chuẩn data
        nextOverColumn.cardOrderIds = nextOverColumn.cards.map(card => card._id)
      }
      // console.log('nextActiveColumn: ', nextActiveColumn)
      // console.log('nextOverColumn: ', nextOverColumn)
      // console.log('nextColumns: ', nextColumns)

      if (triggerFrom === 'handleDragEnd') {
        moveCardToDifferentColumn(
          activeDraggingCardId,
          oldColumnWhenDraggingCard._id,
          nextOverColumn._id,
          nextColumns
        )
      }

      return nextColumns
    })
  }

  const handleDragStart = (event) => {
    // console.log('handleDragStart event')
    setActiveDragItemId(event?.active?.id)
    setActiveDragItemType(event?.active?.data?.current?.columnId ? ACTIVE_DRAG_ITEM_TYPE.CARD : ACTIVE_DRAG_ITEM_TYPE.COLUMN)
    setActiveDragItemData(event?.active?.data?.current)
    // nếu kéo card thì mới thực hiện những hành động set giá trị của oldColumnWhenDraggingCard
    if (event?.active?.data?.current?.columnId) {
      setOldColumnWhenDraggingCard(findColumnByCardId(event?.active?.id))
    }
  }

  const handleDragOver = (event) => {
    // không làm gì nếu kéo column
    if (activeDragItemType === ACTIVE_DRAG_ITEM_TYPE.COLUMN) return

    //kéo thả card thì xử lý thêm để có thể kéo card qua lại giữa các column
    // console.log('handleDragOver')
    // console.log('kéo thả card và chưa làm gì cả')

    const { active, over } = event

    // cần đảm bảo nếu không tồn tại active hoặc over thì không làm gì cả tránh crash web
    if (!over || !active) return

    // activeDraggingCard: cái card đang được kéo
    const { id: activeDraggingCardId, data: { current: activeDraggingCardData } } = active
    // overCard: cái card đang tương tác ở trên hoặc dưới so với cái card đang được kéo
    const { id: overCardId } = over

    // tìm 2 cái columns theo cardId
    const activeColumn = findColumnByCardId(activeDraggingCardId)
    const overColumn = findColumnByCardId(overCardId)
    // console.log('activeColumn: ', activeColumn)
    // console.log('overColumn: ', overColumn)

    if (!activeColumn || !overColumn) return

    // xử lý logic ở đây chỉ khi kéo card qua 2 column khác nhau , nếu kéo trong chính column của nó thì không làm gì vì nó oke rôi
    // vì đây là đoạn xử lý lúc kéo dragOver, còn lúc kéo xong rồi thì nó là dragEnd
    if (activeColumn._id !== overColumn._id) {
      // console.log('code chạy vào đây')
      moveCardBetweenDifferentColumn(
        activeColumn,
        overColumn,
        activeDraggingCardId,
        activeDraggingCardData,
        overCardId,
        active,
        over,
        'handleDragOver'
      )
    }
  }

  const handleDragEnd = (event) => {
    // console.log('handleDragEnd event')
    const { active, over } = event

    // cần đảm bảo nếu không tồn tại active hoặc over thì không làm gì cả tránh crash web
    if (!over || !active) return

    // xử lý kéo thả card
    if (activeDragItemType === ACTIVE_DRAG_ITEM_TYPE.CARD) {
      // console.log('kéo thả card và chưa làm gì cả')

      // activeDraggingCard: cái card đang được kéo
      const { id: activeDraggingCardId, data: { current: activeDraggingCardData } } = active
      // overCard: cái card đang tương tác ở trên hoặc dưới so với cái card đang được kéo
      const { id: overCardId } = over

      // tìm 2 cái columns theo cardId
      const activeColumn = findColumnByCardId(activeDraggingCardId)
      const overColumn = findColumnByCardId(overCardId)
      // console.log('activeColumn: ', activeColumn)
      // console.log('overColumn: ', overColumn)

      if (!activeColumn || !overColumn) return

      // console.log('oldColumnWhenDraggingCard: ', oldColumnWhenDraggingCard._id)
      // console.log('overColumn: ', overColumn._id)
      // console.log('activeDragItemData.columnId: ', activeDragItemData)
      if (oldColumnWhenDraggingCard._id !== overColumn._id) {
        // console.log('hành động kéo thả card giữa 2 column khác nhau')
        moveCardBetweenDifferentColumn(
          activeColumn,
          overColumn,
          activeDraggingCardId,
          activeDraggingCardData,
          overCardId,
          active,
          over,
          'handleDragEnd'
        )
      } else {
        // console.log('hành động kéo thả card trong cùng 1 column')
        // việc kéo thả card trong cùng 1 column ko khác gì so với kéo column trong boardContent
        const oldCardIndex = oldColumnWhenDraggingCard?.cards?.findIndex(card => card._id === activeDragItemId) //lấy vị trí cũ từ oldColumnWhenDraggingCard

        const newCardIndex = overColumn?.cards?.findIndex(card => card._id === overCardId) //lấy vị trí mới từ overColumn

        const dndOrderedCards = arrayMove(oldColumnWhenDraggingCard?.cards, oldCardIndex, newCardIndex)
        // console.log('dndOrderedCards: ', dndOrderedCards)
        const dndOrderedCardsIds = dndOrderedCards.map(card => card._id)

        setOrderedColumnsSate(prevColumns => {
          // clone mảng orderedColumnsSate cũ ra một cái mới để xử lý data rồi return - cập nhật lại orderedColumnsSate mới
          const nextColumns = cloneDeep(prevColumns)
          // tìm tới column mà ta đang thả
          const targetColumn = nextColumns.find(column => column._id === overColumn._id)
          // update 2 giá trị mới trong targetColumn là cards và cardOrderIds
          targetColumn.cards = dndOrderedCards
          targetColumn.cardOrderIds = dndOrderedCardsIds
          return nextColumns
        })
        moveCardInTheSameColumn(dndOrderedCards, dndOrderedCardsIds, oldColumnWhenDraggingCard._id)
      }
    }

    // xử lý kéo thả column
    // nếu vị trí kéo thả khác với vị trí ban đầu
    if (activeDragItemType === ACTIVE_DRAG_ITEM_TYPE.COLUMN && active.id !== over.id) {
      // console.log('kéo thả column và chưa làm gì cả')
      const oldColumnIndex = orderedColumnsSate.findIndex(column => column._id === active.id) //lấy vị trí cũ từ active
      const newColumnIndex = orderedColumnsSate.findIndex(column => column._id === over.id) //lấy vị trí mới từ over
      // code của arrayMove: https://github.com/clauderic/dnd-kit/blob/master/packages/sortable/src/utilities/arrayMove.ts
      const dndOrderedColumns = arrayMove(orderedColumnsSate, oldColumnIndex, newColumnIndex)
      // const dndOrderedColumnsIds = dndOrderedColumns.map(column => column._id)
      // console.log('dndOrderedColumns: ', dndOrderedColumns)
      // console.log('dndOrderedColumnsIds: ', dndOrderedColumnsIds) // sau này làm backend mình sẽ update columnOrderIds trong db

      setOrderedColumnsSate(dndOrderedColumns)
      moveColumns(dndOrderedColumns)

    }
    // những dự liệu sau khi kéo thả này luôn phải đưa về giá trị null mặc đinh ban đầu
    setActiveDragItemData(null)
    setActiveDragItemId(null)
    setActiveDragItemType(null)
    setOldColumnWhenDraggingCard(null)
  }

  // console.log('activeDragItemData: ', activeDragItemData)
  // console.log('activeDragItemId: ', activeDragItemId)
  // console.log('activeDragItemType: ', activeDragItemType)

  const customDropAnimation = {
    sideEffects: defaultDropAnimationSideEffects({
      styles:{
        active:{
          opacity: 0.5
        }
      }
    })
  }
  // ta sẽ tối ưu lại thuật toán phát hiện va chạm cho việc kéo thả card giữa nhiều columns
  // args = arguments = các đối số, tham số
  const collisionDetectionStrategy = useCallback((args) => {
    // console.log('collisionDetectionStrategy')
    if (activeDragItemType === ACTIVE_DRAG_ITEM_TYPE.COLUMN) {
      return closestCorners({ ...args })
    }
    // console.log('arguments: ', args)
    // tìm các điểm giao nhau/va chạm trả về một mảng các va chạm - intersection với con trỏ
    const pointerIntersection = pointerWithin(args)
    // console.log('pointerIntersection: ', pointerIntersection)

    if (!pointerIntersection?.length) return

    // thuật toán phát hiện va chạm sẽ trả về một mảng các va chạm ở đây (không cần bước này nữa)
    // const intersection = !!pointerIntersection?.length
    //   ? pointerIntersection
    //   : rectIntersection(args)
    // // console.log('intersection: ', intersection)
    // tìm overId đầu tiên trong mảng các va chạm ở trên
    let overId = getFirstCollision(pointerIntersection, 'id')
    // console.log('overId: ', overId)
    if (overId) {

      // nếu cái over là column thì sẽ tìm đến cái cardId gần nhất bên trong khu vực va chạm đó dựa vào thuật toán phát hiện va chạm closestCorners hoặc closestCenter đều được
      const checkColumn = orderedColumnsSate.find(column => column._id === overId)
      if (checkColumn) {
        // console.log('overId before: ', overId)
        overId = closestCorners({
          ...args,
          droppableContainers: args.droppableContainers.filter(container => {
            return container.id !== overId && checkColumn?.cardOrderIds?.includes(container.id)
          })
        })[0]?.id
        // console.log('overId after: ', overId)
      }
      lastOverId.current = overId
      return [{ id: overId }]
    }
    // nếu overId là null thì trả về [] tránh crash
    return lastOverId.current ? [{ id: lastOverId.current }] : []

  }, [activeDragItemType, orderedColumnsSate])

  return (
    <DndContext
      sensors={mySensors}
      // update: nếu chỉ dùng closestCorners sẽ có bug flickering + sai lệch dữ liệu (video 37)
      // collisionDetection={closestCorners} // thuật toán phát hiện va chạm của Dnd-kit

      // tự custom nâng cao thuật toán phát hiện va chạm
      collisionDetection={collisionDetectionStrategy}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
      <Box sx={{
        backgroundColor: (theme) => theme.palette.mode === 'dark' ? '#2c3e50' : 'white',
        width: '100%',
        height: (theme) => theme.trelloCustom.boardContentHeight,
        p: '10px 0',
        display: 'flex'
      }}>
        <ListColumns
          columns={orderedColumnsSate}
        />
        <DragOverlay dropAnimation={customDropAnimation}>
          {!activeDragItemType && null}
          {activeDragItemType === ACTIVE_DRAG_ITEM_TYPE.COLUMN && <Column column={activeDragItemData} />}
          {activeDragItemType === ACTIVE_DRAG_ITEM_TYPE.CARD && <CardDetail card={activeDragItemData} />}
        </DragOverlay>
      </Box>
    </DndContext>
  )
}

export default BoardContent