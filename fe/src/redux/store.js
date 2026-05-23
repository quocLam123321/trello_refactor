// Redux: State management tool
import { configureStore } from '@reduxjs/toolkit'
import { activeBoardReducer } from './activeBoard/activeBoardSlice'
import { userReducer } from './user/userSlice'
// redux persist
import { combineReducers } from 'redux' // cái 'redux' có sẵn lúc ta cài @reduxjs/toolkit
import { persistReducer } from 'redux-persist'
import storage from 'redux-persist/lib/storage' // default: localStorage
import { activeCardReducer } from './activeCard/activeCardSlice'
import { notificationsReducer } from './notifications/notificationsSlice'

// cấu hình persist
const rootPersistConfig = {
  key: 'root', // persist do ta chỉ định cứ để mặc định là root
  storage: storage, // lưu vào localStorage (biến storage ở trên)
  whitelist: ['user'] // định nghĩa các slice dữ liệu ĐƯỢC PHÉP duy trì qua mỗi lần f5 trình duyệt
  // blacklist: ['user'] // định nghĩa các slice dữ liệu KHÔNG ĐƯỢC PHÉP duy trì qua mỗi lần f5 trình duyệt
}

// combine các reducers trong dự án ở đây
const reducers = combineReducers({
  activeBoard: activeBoardReducer,
  user: userReducer,
  activeCard: activeCardReducer,
  notifications: notificationsReducer
})

// thực hiện persist các reducer
const persistedReducer = persistReducer(rootPersistConfig, reducers)

export const store = configureStore({
  reducer: persistedReducer,
  // fix warning error when implement redux persist
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({ serializableCheck: false })
})