
import { Router } from 'express'
import { cardController } from '#~/controllers/cardController.js'
import { authMiddleware } from '#~/middlewares/authMiddleware.js'
import { cardValidation } from '#~/validations/cardValidation.js'
import { multerUploadMiddleware } from '#~/middlewares/multerUploadMiddleware.js'

const router = Router()

router.route('/')
  .post(authMiddleware.isAuthorized, cardValidation.createNew, cardController.createNew)

router.route('/:id')
  .put(authMiddleware.isAuthorized,
    multerUploadMiddleware.upload.single('cardCover'),
    cardValidation.update,
    cardController.update
  )

export const cardRoute = router
