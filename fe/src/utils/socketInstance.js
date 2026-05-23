import { io } from 'socket.io-client'
import { API_ENDPOINT } from './constant'

export const socketIoInstance = io(API_ENDPOINT)
