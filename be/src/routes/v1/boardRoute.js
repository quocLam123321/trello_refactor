
import { Router } from 'express'
import { boardController } from '#~/controllers/boardController.js'
import { authMiddleware } from '#~/middlewares/authMiddleware.js'
import { boardValidation } from '#~/validations/boardValidation.js'
import { boardAuthMiddleware } from '#~/middlewares/boardAuthMiddleware.js'

const router = Router()

router.route('/')
  .get(authMiddleware.isAuthorized, boardController.getBoards)
  .post(authMiddleware.isAuthorized, boardValidation.createNew, boardController.createNew)

router.route('/:id')
  .get(authMiddleware.isAuthorized, boardAuthMiddleware.isBoardMember, boardController.getDetail)
  .put(authMiddleware.isAuthorized, boardAuthMiddleware.isBoardMember, boardValidation.updateBoard, boardController.updateBoard)

// api moving card
router.route('/supports/moving_card')
  .put(authMiddleware.isAuthorized, boardAuthMiddleware.isBoardMember, boardValidation.moveCardToDifferentColumn, boardController.moveCardToDifferentColumn)

// api remove member
router.route('/:id/members')
  .put(authMiddleware.isAuthorized, boardAuthMiddleware.isBoardOwner, boardValidation.removeMember, boardController.removeMember)

export const boardRoute = router
