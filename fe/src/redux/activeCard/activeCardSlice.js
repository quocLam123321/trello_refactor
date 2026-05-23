
import { createSlice } from '@reduxjs/toolkit'

const initialState = {
  currentActiveCard: null,
  isShowModalActiveCard: false
}

// khởi tạo slice trong kho lưu trữ - redux store
export const activeBoardSlice = createSlice({
  name: 'activeCard',
  initialState,
  // reducers: nơi xử lý dữ liệu đồng bộ
  // mình sẽ tự định nghĩa các thao tác xử lý bên trong reducers
  reducers: {
    showModalActiveCard: (state) => {
      state.isShowModalActiveCard = true
    },

    clearAndHideCurrentActiveCard: (state) => {
      state.currentActiveCard = null,
      state.isShowModalActiveCard = false
    },
    updateCurrentActiveCard: (state, action) => {
      state.currentActiveCard = action.payload
    }
  },
  // extraReducers: nơi xử lý dữ liệu đồng bộ
  // eslint-disable-next-line no-unused-vars
  extraReducers: (builder) => {}
})

// Actions: Là nơi dành cho các components bên dưới gọi bằng dispatch() tới nó để cập nhật lại dữ liệu thông qua reducer (chạy đồng bộ).
// Để ý ở trên thì không thấy properties actions đâu cả, bởi vì những cái actions này đơn giản là được thằng redux tạo tự động theo tên của reducer nhé.
export const {
  clearAndHideCurrentActiveCard,
  updateCurrentActiveCard,
  showModalActiveCard
} = activeBoardSlice.actions

// Selectors: Là nơi dành cho các components bên dưới gọi bằng useSelector() để lấy dữ liệu từ store.
// Để ý ở trên thì không thấy properties selectors đâu cả, bởi vì những cái selectors này đơn giản là được thằng redux tạo tự động theo tên của slice nhé.
export const selectCurrentActiveCard = (state) => {
  return state.activeCard.currentActiveCard
}
export const selectIsShowModalActiveCard = (state) => {
  return state.activeCard.isShowModalActiveCard
}

// ta sẽ export một thứ của slice này là reducer (không có 's')
// export default activeBoardSlice.reducer
export const activeCardReducer = activeBoardSlice.reducer
