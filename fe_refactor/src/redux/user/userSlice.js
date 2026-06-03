import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { API_ENDPOINT } from '~/utils/constants'
import authorizedAxiosInstance from '~/utils/authorizeAxios'
import { toast } from 'react-toastify'

// khởi tạo giá trị sate trong redux
const initialState = {
  currentUser: null
}

// hành động call api bất đồng bộ
// login
export const loginUserAPI = createAsyncThunk(
  'user/loginUserAPI',
  async (data) => {
    const response = await authorizedAxiosInstance.post(`${API_ENDPOINT}/v1/users/login`, data)
    return response.data
  }
)

// logout
export const logoutUserAPI = createAsyncThunk(
  'user/logoutUserAPI',
  async (showSuccessMessage = true) => {
    const response = await authorizedAxiosInstance.delete(`${API_ENDPOINT}/v1/users/logout`)
    if (showSuccessMessage) toast.success('Logged out successfully!', { position: 'bottom-right' })
    return response.data
  }
)

// update user profile
export const updateUserProfileAPI = createAsyncThunk(
  'user/updateUserProfileAPI',
  async (data) => {
    const response = await authorizedAxiosInstance.put(`${API_ENDPOINT}/v1/users/update`, data)
    return response.data
  }
)

// khởi tạo slice trong kho lưu trữ - redux store
export const userSlice = createSlice({
  name: 'user',
  initialState,
  // reducers xử lý dữ liệu đồng bộ
  reducers: {},
  // extraReducers xử lý dữ liệu bất đồng bộ
  extraReducers: (builder) => {
    // login
    builder.addCase(loginUserAPI.fulfilled, (state, action) => {
      state.currentUser = action.payload
    })
    // logout
    builder.addCase(logoutUserAPI.fulfilled, (state) => {
      // clear current user data in state khi logout thành công
      state.currentUser = null
    })
    // update user profile
    builder.addCase(updateUserProfileAPI.fulfilled, (state, action) => {
      state.currentUser = action.payload
    })
  }
})

// Actions: Là nơi dành cho các components bên dưới gọi bằng dispatch() tới nó để cập nhật lại dữ liệu thông qua reducer (chạy đồng bộ).
// Để ý ở trên thì không thấy properties actions đâu cả, bởi vì những cái actions này đơn giản là được thằng redux tạo tự động theo tên của reducer nhé.

// Selectors: Là nơi dành cho các components bên dưới gọi bằng useSelector() để lấy dữ liệu từ store.
// Để ý ở trên thì không thấy properties selectors đâu cả, bởi vì những cái selectors này đơn giản là được thằng redux tạo tự động theo tên của slice nhé.
export const selectCurrentUser = (state) => state.user.currentUser

// ta sẽ export một thứ của slice này là reducer (không có 's')
// export default userSlice.reducer
export const userReducer = userSlice.reducer
