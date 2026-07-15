
import { Router } from 'express'
import { columnController } from '#~/controllers/columnController.js'
import { columnValidation } from '#~/validations/columnValidation.js'
import { authMiddleware } from '#~/middlewares/authMiddleware.js'
import { boardAuthMiddleware } from '#~/middlewares/boardAuthMiddleware.js'

const router = Router()

router.route('/')
  .post(authMiddleware.isAuthorized, boardAuthMiddleware.isBoardMember, columnValidation.createNew, columnController.createNew)

router.route('/:id')
  .put(authMiddleware.isAuthorized, boardAuthMiddleware.isBoardMember, columnValidation.updateColumn, columnController.updateColumn)
  .delete(authMiddleware.isAuthorized, boardAuthMiddleware.isBoardMember, columnValidation.deleteColumn, columnController.deleteColumn)

export const columnRoute = router
