
import { Router } from 'express'
import { columnController } from '#~/controllers/columnController.js'
import { columnValidation } from '#~/validations/columnValidation.js'
import { authMiddleware } from '#~/middlewares/authMiddleware.js'

const router = Router()

router.route('/')
  .post(authMiddleware.isAuthorized, columnValidation.createNew, columnController.createNew)

router.route('/:id')
  .put(authMiddleware.isAuthorized, columnValidation.updateColumn, columnController.updateColumn)
  .delete(authMiddleware.isAuthorized, columnValidation.deleteColumn, columnController.deleteColumn)

export const columnRoute = router
