import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'
import { toast } from 'react-toastify'
import authorizedAxiosInstance from '~/utils/authorizeAxios'
import { API_ENDPOINT } from '~/utils/constant'

// khởi tạo giá trị state của một slice trong redux
const initialState = {
  currentUser: null
}

// các hành động gọi api (bất đồng bộ) và cập nhật dữ liệu vào redux, dùng middleware createAsyncThunk đi kèm với extraReducers
export const loginUserAPI = createAsyncThunk(
  'user/loginUserAPI', // tên fuc call api thường = slice name + func name
  async (data) => {
    const response = await authorizedAxiosInstance.post(`${API_ENDPOINT}/v1/users/login`, data)
    return response.data
  }
)

export const logoutUserAPI = createAsyncThunk(
  'user/logoutUserAPI', // tên fuc call api thường = slice name + func name
  async (showSuccessMessage = true) => {
    const response = await authorizedAxiosInstance.delete(`${API_ENDPOINT}/v1/users/logout`)
    if (showSuccessMessage) toast.success('You have been logged out successfully!', { theme: 'colored' })
    return response.data
  }
)

export const updateUserAPI = createAsyncThunk(
  'user/updateUserAPI', // tên fuc call api thường = slice name + func name
  async (data) => {
    const response = await authorizedAxiosInstance.put(`${API_ENDPOINT}/v1/users/update`, data)
    return response.data
  }
)

// khởi tạo slice trong kho lưu trữ - redux store
export const userSlice = createSlice({
  name: 'user',
  initialState,
  // reducers: nơi xử lý dữ liệu đồng bộ
  // mình sẽ tự định nghĩa các thao tác xử lý bên trong reducers
  reducers: {},
  // extraReducers: nơi xử lý dữ liệu đồng bộ
  extraReducers: (builder) => {
    builder.addCase(loginUserAPI.fulfilled, (state, action) => {
      // action.payload ở đây chính là cái response.data của hàm call api trả về
      const user = action.payload

      // update lại dữ liệu của currentUser
      state.currentUser = user
    })
    builder.addCase(logoutUserAPI.fulfilled, (state) => {
      // update lại dữ liệu của currentUser
      state.currentUser = null
    })
    builder.addCase(updateUserAPI.fulfilled, (state, action) => {
      // action.payload ở đây chính là cái response.data của hàm call api trả về
      const user = action.payload

      // update lại dữ liệu của currentUser
      state.currentUser = user
    })
  }
})

// Actions: Là nơi dành cho các components bên dưới gọi bằng dispatch() tới nó để cập nhật lại dữ liệu thông qua reducer (chạy đồng bộ).
// Để ý ở trên thì không thấy properties actions đâu cả, bởi vì những cái actions này đơn giản là được thằng redux tạo tự động theo tên của reducer nhé.
// export const {} = userSlice.actions

// Selectors: Là nơi dành cho các components bên dưới gọi bằng useSelector() để lấy dữ liệu từ store.
// Để ý ở trên thì không thấy properties selectors đâu cả, bởi vì những cái selectors này đơn giản là được thằng redux tạo tự động theo tên của slice nhé.
export const selectCurrentUser = (state) => {
  return state.user.currentUser
}

// ta sẽ export một thứ của slice này là reducer (không có 's')
// export default userSlice.reducer
export const userReducer = userSlice.reducer
