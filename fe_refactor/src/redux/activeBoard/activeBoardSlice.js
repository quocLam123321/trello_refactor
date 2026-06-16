import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import authorizedAxiosInstance from '~/utils/authorizeAxios'
import { API_ENDPOINT } from '~/utils/constants'
import { generatePlaceholderCard } from '~/utils/formatters'
import _ from 'lodash-es'
import { mapOrder } from '~/utils/sort'

const initialState = {
  activeBoard: null
}

export const fetchBoarDetailsAPI = createAsyncThunk(
  'activeBoard/fetchBoarDetailsAPI', // tên fuc call api thường = slice name + func name
  async (boardId) => {
    const response = await authorizedAxiosInstance.get(`${API_ENDPOINT}/v1/boards/${boardId}`)
    return response.data
  }
)

const activeBoardSlice = createSlice({
  name: 'activeBoard',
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
    }
  },
  extraReducers: (builder) => {
    builder.addCase(fetchBoarDetailsAPI.fulfilled, (state, action) => {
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

export const { updateCurrentActiveBoard, updateCardInBoard } = activeBoardSlice.actions

export const selectCurrentActiveBoard = (state) => {
  return state.activeBoard.currentActiveBoard
}

export const activeBoardReducer = activeBoardSlice.reducer
