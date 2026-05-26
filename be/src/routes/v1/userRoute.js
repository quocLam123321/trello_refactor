import { Router } from 'express'
import { userController } from '#~/controllers/userController.js'
import { authMiddleware } from '#~/middlewares/authMiddleware.js'
import { multerUploadMiddleware } from '#~/middlewares/multerUploadMiddleware.js'
import { userValidation } from '#~/validations/userValidation.js'


const router = Router()

router.route('/register')
  .post(userValidation.createNew, userController.createNew)

router.route('/verify')
  .put(userValidation.verify, userController.verify)

router.route('/login')
  .post(userValidation.login, userController.login)

router.route('/logout')
  .delete(userController.logout)

router.route('/refresh_token')
  .put(userController.refreshToken)

router.route('/update')
  .put(
    authMiddleware.isAuthorized,
    multerUploadMiddleware.upload.single('avatar'),
    userValidation.update,
    userController.update
  )

export const userRoute = router
