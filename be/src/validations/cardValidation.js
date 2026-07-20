
import Joi from 'joi'
import { StatusCodes } from 'http-status-codes'
import ApiError from '#~/utils/ApiError.js'
import { OBJECT_ID_RULE, OBJECT_ID_RULE_MESSAGE } from '#~/utils/validators.js'
import { CARD_MEMBER_ACTIONS } from '#~/utils/constants.js'

const createNew = async (req, res, next) => {
  const correctSchema = Joi.object({
    title: Joi.string().required().min(3).max(50).trim().strict(),
    boardId: Joi.string().required().pattern(OBJECT_ID_RULE).message(OBJECT_ID_RULE_MESSAGE),
    columnId: Joi.string().required().pattern(OBJECT_ID_RULE).message(OBJECT_ID_RULE_MESSAGE)
  })

  try {
    // console.log('validation')

    await correctSchema.validateAsync(req.body, { abortEarly: false })
    next()
  } catch (error) {
    // res.status(StatusCodes.UNPROCESSABLE_ENTITY).json({ message: new Error(error).message })
    next(new ApiError(StatusCodes.UNPROCESSABLE_ENTITY, new Error(error).message))
  }

}

const update = async (req, res, next) => {
  // lưu ý ko dùng required() trong update
  const correctCondition = Joi.object({
    title: Joi.string().min(3).max(50).trim().strict(),
    description: Joi.string().optional(),

    commentToAdd: Joi.object({
      content: Joi.string().required().trim().strict()
    }).optional(),

    incomingMemberInfo: Joi.object({
      action: Joi.string().required().valid(...Object.values(CARD_MEMBER_ACTIONS)),
      userId: Joi.string().required().pattern(OBJECT_ID_RULE).message(OBJECT_ID_RULE_MESSAGE)
    }).optional()
  })
  try {
    await correctCondition.validateAsync(req.body, { abortEarly: false })
    next()
  } catch (error) {
    next(new ApiError(StatusCodes.UNPROCESSABLE_ENTITY, new Error(error).message))
  }
}

export const cardValidation = {
  createNew,
  update
}
