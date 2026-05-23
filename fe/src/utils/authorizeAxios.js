import axios from 'axios'
import { toast } from 'react-toastify'
import { interceptorLoadingElements } from './formatters'
import { logoutUserAPI, selectCurrentUser } from '~/redux/user/userSlice'
import { refreshTokenAPI } from '~/apis'

/**
 * Đây là file js thuần nên là ta sẽ không thể làm việc với dispatch của redux được
 * Giải pháp: Inject Store (tiêm)
 */
let axiosReduxStore
export const injectStore = (mainStore) => axiosReduxStore = mainStore

// Khởi tạo một đối tượng Axios (authorizedAxiosInstance) mục đích để custom và cấu hình chung cho dự án.
let authorizedAxiosInstance = axios.create()

// Thời gian chờ tối đa của 1 request: để 10 phút
authorizedAxiosInstance.defaults.timeout = 1000 * 60 * 10

// withCredentials: Sẽ cho phép axios tự động gửi cookie trong mỗi request lên BE (phục vụ việc chúng ta sẽ lưu JWT tokens (refresh & access) vào trong httpOnly Cookie của trình duyệt)
authorizedAxiosInstance.defaults.withCredentials = true

/**
* Cấu hình Interceptors (Bộ đánh chặn vào giữa mọi Request & Response)
* https://axios-http.com/docs/interceptors
*/

// Interceptors Request: Can thiệp vào giữa những request được gửi tới BE
authorizedAxiosInstance.interceptors.request.use(
  // Do something before request is sent
  (config) => {
    // kỹ thuật chặn spam click
    interceptorLoadingElements(true)
    return config
  },
  // Do something with request error
  (error) => {
    return Promise.reject(error)
  })

let refreshTokenPromise = null

// Interceptors Response: Can thiệp vào giữa những response nhận được từ BE
authorizedAxiosInstance.interceptors.response.use(
  (response) => {
    // kỹ thuật chặn spam click
    interceptorLoadingElements(false)
    return response
  }, (error) => {
    console.log('🚀 ~ error:', error)
    // mọi mã status code nằm ngoài khoảng 200 - 299 sẽ là error và nhảy vào đây
    // xử lý tập trung phần hiển thị thông báo lỗi trả về từ mọi api ở đây (clean code)

    /** Xử lý refresh token tự động */
    // Case 1: nếu nhận về 401 -> logout user
    if (error.response?.status === 401) {
      axiosReduxStore.dispatch(logoutUserAPI(false))
    }

    // Case 2: nếu nhận về 410 -> refresh token
    // lấy những req  đang bị lỗi
    const originalRequest = error.config
    if (error.response?.status === 410 && !originalRequest._retry) {
      // gán giá trị cho _retry để refresh token chỉ gọi 1 lần tại 1 thời điểm
      originalRequest._retry = true
      if (!refreshTokenPromise) {
        refreshTokenPromise = refreshTokenAPI()
          .then(data => {
            // mình xử lý cookie bên be rồi
            return data?.accessToken
          })
          .catch((err) => {
            // dù lỗi gì xảy ra trong lúc refresh token thì ta cũng sẽ logout user
            axiosReduxStore.dispatch(logoutUserAPI(false))
            return Promise.reject(err)
          })
          .finally(() => {
            // set lại promise
            refreshTokenPromise = null
          })
      }
      return refreshTokenPromise
        .then(() => {
          // retry lại các req lỗi
          return authorizedAxiosInstance(originalRequest)
        })
    }

    // kỹ thuật chặn spam click
    interceptorLoadingElements(false)

    let errorMessage = error.message
    if (error.response?.data?.message) {
      errorMessage = error.response.data.message
    }
    // dùng toast để hiển thị toàn bộ lỗi lên màn hình trừ lỗi 410 GONE (refresh lại token)
    if (error.response?.status !== 410) {
      toast.error(errorMessage, {
        position: 'bottom-left'
      })
    }

    return Promise.reject(error)
  })


export default authorizedAxiosInstance
