import { userReducer } from './user/userSlice'
import { activeBoardReducer } from './activeBoard/activeBoardSlice'
import { activeCardReducer } from './activeCard/activeCardSlice'
import { notificationsReducer } from './notifications/notificationsSlice'
import storage from 'redux-persist/lib/storage'
import { combineReducers, configureStore } from '@reduxjs/toolkit'
import { persistReducer } from 'redux-persist'


// https://gemini.google.com/share/7580aaf81af0
// kéo xuống dưới cùng để xem giải thích
const safeStorage = storage.default || storage

// cấu hình redux persist dùng cho các store nào cần
const rootPersistConfig = {
  key: 'root', // persist do ta chỉ định cứ để mặc định là root
  storage: safeStorage, // lưu vào localStorage (biến storage ở trên)
  whitelist: ['user'] // định nghĩa các slice dữ liệu ĐƯỢC PHÉP duy trì qua mỗi lần f5 trình duyệt
  // blacklist: ['user'] // định nghĩa các slice dữ liệu KHÔNG ĐƯỢC PHÉP duy trì qua mỗi lần f5 trình duyệt
}

// combine các reducers
const reducers = combineReducers({
  user: userReducer,
  activeBoard: activeBoardReducer,
  activeCard: activeCardReducer,
  notifications: notificationsReducer
})

// thực hiện persist các reducers đã combine ở trên
const persistedReducer = persistReducer(rootPersistConfig, reducers)

export const store = configureStore({
  reducer: persistedReducer,
  // fix warning error when implement redux persist
  middleware: (getDefaultMiddleware) => getDefaultMiddleware({ serializableCheck: false })
})
