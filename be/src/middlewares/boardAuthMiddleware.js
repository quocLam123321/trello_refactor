import { StatusCodes } from 'http-status-codes'
import { boardModel } from '#~/models/boardModel.js'
import { columnModel } from '#~/models/columnModel.js'
import { cardModel } from '#~/models/cardModel.js'
import ApiError from '#~/utils/ApiError.js'

// Hàm helper để trích xuất boardId từ request
const extractBoardId = async (req) => {
  let boardId = req.body.boardId
  if (boardId) return boardId

  // Trường hợp di chuyển card giữa các column (API moving_card)
  if (req.body.currentCardId) {
    const card = await cardModel.findOneById(req.body.currentCardId)
    if (!card) throw new ApiError(StatusCodes.NOT_FOUND, 'Card not found to authorize')
    return card.boardId.toString()
  }

  // Trường hợp thao tác qua id trên params (ví dụ: /:id)
  const { id } = req.params
  if (!id) return null

  const url = req.originalUrl
  if (url.includes('/v1/boards')) {
    return id
  }
  if (url.includes('/v1/columns')) {
    const column = await columnModel.findOneById(id)
    if (!column) throw new ApiError(StatusCodes.NOT_FOUND, 'Column not found to authorize')
    return column.boardId.toString()
  }
  if (url.includes('/v1/cards')) {
    const card = await cardModel.findOneById(id)
    if (!card) throw new ApiError(StatusCodes.NOT_FOUND, 'Card not found to authorize')
    return card.boardId.toString()
  }

  return null
}

// Middleware kiểm tra quyền là Member hoặc Owner
const isBoardMember = async (req, res, next) => {
  try {
    const userId = req.jwtDecoded?._id
    if (!userId) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, 'Unauthorized!')
    }

    const boardId = await extractBoardId(req)
    if (!boardId) {
      throw new ApiError(StatusCodes.BAD_REQUEST, 'Board ID is required for authorization!')
    }

    const board = await boardModel.findOneById(boardId)
    if (!board) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Board not found!')
    }

    // Kiểm tra xem user có phải Owner hoặc Member không
    const isOwner = board.ownerIds.some(id => id.toString() === userId)
    const isMember = board.memberIds.some(id => id.toString() === userId)

    if (!isOwner && !isMember) {
      throw new ApiError(StatusCodes.FORBIDDEN, 'Access denied. You are not a member of this board.')
    }

    // Gán thông tin board vào request để dùng tiếp nếu cần ở các bước sau
    req.board = board
    next()
  } catch (error) {
    next(error)
  }
}

// Middleware chỉ kiểm tra quyền là Owner
const isBoardOwner = async (req, res, next) => {
  try {
    const userId = req.jwtDecoded?._id
    if (!userId) {
      throw new ApiError(StatusCodes.UNAUTHORIZED, 'Unauthorized!')
    }

    const boardId = await extractBoardId(req)
    if (!boardId) {
      throw new ApiError(StatusCodes.BAD_REQUEST, 'Board ID is required for authorization!')
    }

    const board = await boardModel.findOneById(boardId)
    if (!board) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Board not found!')
    }

    // Kiểm tra xem user có phải Owner không
    const isOwner = board.ownerIds.some(id => id.toString() === userId)

    if (!isOwner) {
      throw new ApiError(StatusCodes.FORBIDDEN, 'Access denied. Only board owners can perform this action.')
    }

    req.board = board
    next()
  } catch (error) {
    next(error)
  }
}

export const boardAuthMiddleware = {
  isBoardMember,
  isBoardOwner
}
