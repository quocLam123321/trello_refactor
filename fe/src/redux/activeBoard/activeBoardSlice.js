import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import authorizedAxiosInstance from '~/utils/authorizeAxios'
import { API_ENDPOINT } from '~/utils/constant'
import { generatePlaceholderCard } from '~/utils/formatters'
import { isEmpty } from 'lodash'
import { mapOrder } from '~/utils/sort'

// khởi tạo giá trị state của một slice trong redux
const initialState = {
  currentActiveBoard: null
}

// các hành động gọi api (bất đồng bộ) và cập nhật dữ liệu vào redux, dùng middleware createAsyncThunk đi kèm với extraReducers
export const fetchBoarDetailsAPI = createAsyncThunk(
  'activeBoard/fetchBoarDetailsAPI', // tên fuc call api thường = slice name + func name
  async (boardId) => {
    const response = await authorizedAxiosInstance.get(`${API_ENDPOINT}/v1/boards/${boardId}`)
    return response.data
  }
)

// khởi tạo slice trong kho lưu trữ - redux store
export const activeBoardSlice = createSlice({
  name: 'activeBoard',
  initialState,
  // reducers: nơi xử lý dữ liệu đồng bộ
  // mình sẽ tự định nghĩa các thao tác xử lý bên trong reducers
  reducers: {
    // luôn cần cặp {} cho func của reducers dù code chỉ có 1 dòng (chuẩn của redux)
    updateCurrentActiveBoard: (state, action) => {
      // action.payload là chuẩn đặt tên nhận dữ liệu vào reducers, ở đây ta gán nó ra 1 biến có nghĩa là fullBoard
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
  // extraReducers: nơi xử lý dữ liệu đồng bộ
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
        if (isEmpty(column.cards)) {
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

// Actions: Là nơi dành cho các components bên dưới gọi bằng dispatch() tới nó để cập nhật lại dữ liệu thông qua reducer (chạy đồng bộ).
// Để ý ở trên thì không thấy properties actions đâu cả, bởi vì những cái actions này đơn giản là được thằng redux tạo tự động theo tên của reducer nhé.
export const { updateCurrentActiveBoard, updateCardInBoard } = activeBoardSlice.actions

// Selectors: Là nơi dành cho các components bên dưới gọi bằng useSelector() để lấy dữ liệu từ store.
// Để ý ở trên thì không thấy properties selectors đâu cả, bởi vì những cái selectors này đơn giản là được thằng redux tạo tự động theo tên của slice nhé.
export const selectCurrentActiveBoard = (state) => {
  return state.activeBoard.currentActiveBoard
}

// ta sẽ export một thứ của slice này là reducer (không có 's')
// export default activeBoardSlice.reducer
export const activeBoardReducer = activeBoardSlice.reducer
