import { io } from 'socket.io-client'
import { API_ENDPOINT } from './constants'

export const socketIoInstance = io(API_ENDPOINT)
