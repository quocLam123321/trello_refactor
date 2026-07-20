import { Router } from 'express'
import { invitationController } from '#~/controllers/invitationController.js'
import { authMiddleware } from '#~/middlewares/authMiddleware.js'
import { invitationValidation } from '#~/validations/invitationValidation.js'
import { boardAuthMiddleware } from '#~/middlewares/boardAuthMiddleware.js'

const router = Router()

router.route('/board')
  .post(authMiddleware.isAuthorized,
    boardAuthMiddleware.isBoardOwner,
    invitationValidation.createNewBoardInvitation,
    invitationController.createNewBoardInvitation
  )

// get invitation by user
router.route('/')
  .get(authMiddleware.isAuthorized, invitationController.getInvitations)

// update status của board invitation
router.route('/board/:invitationId')
  .put(authMiddleware.isAuthorized,
    invitationValidation.updateBoardInvitation,
    invitationController.updateBoardInvitation)

export const invitationRoute = router
