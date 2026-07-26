import { createAsyncThunk, createSlice, current } from '@reduxjs/toolkit'
import authorizedAxiosInstance from '~/utils/authorizeAxios'
import { API_ENDPOINT } from '~/utils/constants'
import { generatePlaceholderCard } from '~/utils/formatters'
import _ from 'lodash-es'
import { mapOrder } from '~/utils/sort'

const initialState = {
  currentActiveBoard: null
}

export const fetchBoardDetailsAPI = createAsyncThunk(
  'activeBoard/fetchBoardDetailsAPI', // tên fuc call api thường = slice name + func name
  async (boardId) => {
    const response = await authorizedAxiosInstance.get(`${API_ENDPOINT}/v1/boards/${boardId}`)
    return response.data
  }
)

const activeBoardSlice = createSlice({
  name: 'currentActiveBoard',
  initialState,
  reducers: {
    // luôn cần cặp {} cho func của reducers dù code chỉ có 1 dòng (chuẩn của redux)
    updateCurrentActiveBoard: (state, action) => {
      const board = action.payload

      // xử lý dữ liệu nếu cần thiết
      //...

      // update lại dữ liệu của currentActiveBoard
      state.currentActiveBoard = board
    },
    updateCardInBoard: (state, action) => {
      // update nested data, làm chay nha ko có magic nào ở đây đâu
      // đi sâu xuống cái board để tìm cái card cần update
      const newCardData = action.payload
      // tìm column của cái card cần update
      const columnToFind = state.currentActiveBoard.columns.find(c => c._id === newCardData.columnId)
      if (columnToFind) {
        // card cần update
        const cardToUpdate = columnToFind.cards.find(c => c._id === newCardData._id)
        if (cardToUpdate) {
          // update card
          Object.keys(newCardData).forEach(key => {
            cardToUpdate[key] = newCardData[key]
          })
        }
      }
    },
    removeMember: (state, action) => {
      const memberId = action.payload
      const board = state.currentActiveBoard
      if (!board) return

      // 1. Xóa khỏi danh sách members & FE_allUsers của Board
      if (board.members) {
        board.members = board.members.filter(user => user._id !== memberId)
      }
      if (board.FE_allUsers) {
        board.FE_allUsers = board.FE_allUsers.filter(user => user._id !== memberId)
      }

      // 2. Cascade: Quét qua tất cả column & card để lọc bỏ member và comment của member đó
      if (board.columns) {
        board.columns.forEach(column => {
          if (column.cards) {
            column.cards.forEach(card => {
              // Lọc bỏ khỏi danh sách memberIds của Card
              if (card.memberIds) {
                card.memberIds = card.memberIds.filter(id => id !== memberId)
              }
              // Lọc bỏ các comment của user này trong Card
              if (card.comments) {
                card.comments = card.comments.filter(comment => comment.userId !== memberId)
              }
            })
          }
        })
      }
    },
    pushNewMemberToBoard: (state, action) => {
      const newMember = action.payload
      if (!newMember) return // Thêm dòng này để phòng ngừa crash nếu data rỗng
      const board = state.currentActiveBoard
      if (!board) return
      // Thêm thành viên mới vào mảng members (nếu chưa tồn tại)
      if (!board.members) board.members = []
      const isExistInMembers = board.members.some(user => user._id === newMember._id)
      if (!isExistInMembers) {
        board.members.push(newMember)
      }
      // Thêm thành viên mới vào mảng FE_allUsers (nếu chưa tồn tại)
      if (!board.FE_allUsers) board.FE_allUsers = []
      const isExistInAllUsers = board.FE_allUsers.some(user => user._id === newMember._id)
      if (!isExistInAllUsers) {
        board.FE_allUsers.push(newMember)
      }
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchBoardDetailsAPI.fulfilled, (state, action) => {
      // action.payload ở đây chính là cái response.data của hàm call api trả về
      let board = action.payload

      // xử lý 2 mảng ownerIds và memberIds thành mảng users
      board.FE_allUsers = board.owners.concat(board.members)

      // xử lý dữ liệu nếu cần thiết
      // sort luôn ở đây
      board.columns = mapOrder(board.columns, board.columnOrderIds, '_id')

      // xử lý vấn đề placeholderCard
      board.columns.forEach(column => {
        if (_.isEmpty(column.cards)) {
          column.cards = [generatePlaceholderCard(column)]
          column.cardOrderIds = [generatePlaceholderCard(column)._id]
        } else {
          // sort card
          column.cards = mapOrder(column.cards, column.cardOrderIds, '_id')
        }
      })

      // update lại dữ liệu của currentActiveBoard
      state.currentActiveBoard = board
    })
  }
})

export const { updateCurrentActiveBoard, updateCardInBoard, removeMember, pushNewMemberToBoard } = activeBoardSlice.actions

export const selectCurrentActiveBoard = (state) => {
  return state.activeBoard.currentActiveBoard
}

export const activeBoardReducer = activeBoardSlice.reducer
