
import { Router } from 'express'
import { cardController } from '#~/controllers/cardController.js'
import { authMiddleware } from '#~/middlewares/authMiddleware.js'
import { cardValidation } from '#~/validations/cardValidation.js'
import { multerUploadMiddleware } from '#~/middlewares/multerUploadMiddleware.js'
import { boardAuthMiddleware } from '#~/middlewares/boardAuthMiddleware.js'

const router = Router()

router.route('/')
  .post(authMiddleware.isAuthorized, boardAuthMiddleware.isBoardMember, cardValidation.createNew, cardController.createNew)

router.route('/:id')
  .put(authMiddleware.isAuthorized,
    boardAuthMiddleware.isBoardMember,
    multerUploadMiddleware.upload.single('cardCover'),
    cardValidation.update,
    cardController.update
  )

export const cardRoute = router
