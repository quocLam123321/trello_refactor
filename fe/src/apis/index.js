
import { toast } from 'react-toastify'
import authorizedAxiosInstance from '~/utils/authorizeAxios'
import { API_ENDPOINT } from '~/utils/constant'

// Boards
// đã đưa vào redux
// export const fetchBoarDetailsAPI = async (boardId) => {
//   const response = await axios.get(`${API_ENDPOINT}/v1/boards/${boardId}`)
//   return response.data
// }

export const updateBoardDetailsAPI = async (boardId, updateBoard) => {
  const response = await authorizedAxiosInstance.put(`${API_ENDPOINT}/v1/boards/${boardId}`, updateBoard)
  return response.data
}

export const moveCardToDifferentColumnAPI = async (updateData) => {
  const response = await authorizedAxiosInstance.put(`${API_ENDPOINT}/v1/boards/supports/moving_card`, updateData)
  return response.data
}

// Columns
export const createNewColumnAPI = async (newColumnData) => {
  const response = await authorizedAxiosInstance.post(`${API_ENDPOINT}/v1/columns`, newColumnData)
  return response.data
}

export const updateColumnDetailsAPI = async (columnId, updateColumn) => {
  const response = await authorizedAxiosInstance.put(`${API_ENDPOINT}/v1/columns/${columnId}`, updateColumn)
  return response.data
}

export const deleteColumnDetailsAPI = async (columnId) => {
  const response = await authorizedAxiosInstance.delete(`${API_ENDPOINT}/v1/columns/${columnId}`)
  return response.data
}

// Cards
export const createNewCardAPI = async (newCardData) => {
  const response = await authorizedAxiosInstance.post(`${API_ENDPOINT}/v1/cards`, newCardData)
  return response.data
}

// Users
export const registerUserAPI = async (newUserData) => {
  const response = await authorizedAxiosInstance.post(`${API_ENDPOINT}/v1/users/register`, newUserData)
  toast.success('Account created successfully! Please check and verify your account before logging in!', { theme: 'colored' })
  return response.data
}

export const verifyUserAPI = async (data) => {
  const response = await authorizedAxiosInstance.put(`${API_ENDPOINT}/v1/users/verify`, data)
  toast.success('Your account has been verified! Now you can login to enjoy our services!', { theme: 'colored' })
  return response.data
}

export const refreshTokenAPI = async () => {
  const response = await authorizedAxiosInstance.put(`${API_ENDPOINT}/v1/users/refresh_token`)
  return response.data
}

export const fetchBoardsAPI = async (searchPath) => {
  const response = await authorizedAxiosInstance.get(`${API_ENDPOINT}/v1/boards${searchPath}`)
  return response.data
}

export const createNewBoardAPI = async (newBoardData) => {
  const response = await authorizedAxiosInstance.post(`${API_ENDPOINT}/v1/boards`, newBoardData)
  toast.success('Board created successfully!', { theme: 'colored' })
  return response.data
}

export const updateCardDetailsAPI = async (cardId, updateCard) => {
  const response = await authorizedAxiosInstance.put(`${API_ENDPOINT}/v1/cards/${cardId}`, updateCard)
  return response.data
}

export const inviteUserToBoardAPI = async (data) => {
  const response = await authorizedAxiosInstance.post(`${API_ENDPOINT}/v1/invitations/board`, data)
  toast.success('User invited successfully!', { theme: 'colored' })
  return response.data
}
