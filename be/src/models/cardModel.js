import Joi from 'joi'
import { EMAIL_RULE, EMAIL_RULE_MESSAGE, OBJECT_ID_RULE, OBJECT_ID_RULE_MESSAGE } from '#~/utils/validators.js'
import { mongodb } from '#~/config/mongodb.js'
import { ObjectId } from 'mongodb'
import { CARD_MEMBER_ACTIONS } from '#~/utils/constants.js'

// Define Collection (name & schema)
const CARD_COLLECTION_NAME = 'cards'
const CARD_COLLECTION_SCHEMA = Joi.object({
  boardId: Joi.string().required().pattern(OBJECT_ID_RULE).message(OBJECT_ID_RULE_MESSAGE),
  columnId: Joi.string().required().pattern(OBJECT_ID_RULE).message(OBJECT_ID_RULE_MESSAGE),

  title: Joi.string().required().min(3).max(50).trim().strict(),
  description: Joi.string().optional(),

  cover: {
    url: Joi.string().default(null),
    publicId: Joi.string().default(null)
  },
  memberIds: Joi.array().items(
    Joi.string().pattern(OBJECT_ID_RULE).message(OBJECT_ID_RULE_MESSAGE)
  ),
  // dữ liệu comment của card ta sẽ học cách nhúng - embedded vào bản ghi card luôn
  comments: Joi.array().items({
    userId: Joi.string().pattern(OBJECT_ID_RULE).message(OBJECT_ID_RULE_MESSAGE),
    userEmail: Joi.string().pattern(EMAIL_RULE).message(EMAIL_RULE_MESSAGE),
    userAvatar: Joi.string(),
    userDisplayName: Joi.string(),
    content: Joi.string(),
    // chô này lưu ý vì dùng hàm $push để thêm comment nên không set default Date.now luôn giống cái insertOne nhue crate được
    commentedAt: Joi.date().timestamp()
  }).default([]),

  createdAt: Joi.date().timestamp('javascript').default(Date.now),
  updatedAt: Joi.date().timestamp('javascript').default(null),
  _destroy: Joi.boolean().default(false)
})

// chỉ định những fields ta không cho phép update
const INVALID_UPDATE_FIELDS = ['_id', 'createdAt']

const createNew = async (data) => {
  try {
    // validate dữ liệu một lần nữa trước khi lưu vào sb
    const validatedData = await CARD_COLLECTION_SCHEMA.validateAsync(data, { abortEarly: false })
    const newCardToAdd = {
      ...validatedData,
      boardId: new ObjectId(validatedData.boardId),
      columnId: new ObjectId(validatedData.columnId)
    }
    const createdCard = await mongodb.GET_DB().collection(CARD_COLLECTION_NAME).insertOne(newCardToAdd)
    return createdCard
  } catch (error) { throw new Error(error) }
}

const findOneById = async (id) => {
  try {
    const card = await mongodb.GET_DB().collection(CARD_COLLECTION_NAME).findOne({ _id: new ObjectId(id) })
    return card
  } catch (error) {
    throw new Error(error)
  }
}

const updateCard = async (id, updateData) => {
  try {
    // lọc field
    Object.keys(updateData).forEach(field => {
      if (INVALID_UPDATE_FIELDS.includes(field)) {
        delete updateData[field]
      }
    })
    const result = await mongodb.GET_DB().collection(CARD_COLLECTION_NAME).findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateData },
      { returnDocument: 'after' } //có cái này để nó trả về document mới đã được update
    )
    return result
  } catch (error) { throw new Error(error) }
}

const deleteAllCardsByColumnId = async (columnId) => {
  try {
    const result = await mongodb.GET_DB().collection(CARD_COLLECTION_NAME).deleteMany({ columnId: new ObjectId(columnId) })
    return result
  } catch (error) {
    throw new Error(error)
  }
}

const unshiftNewComment = async (cardId, commentData) => {
  try {
    const commentDataBeforeAdd = {
      ...commentData,
      userId: new ObjectId(commentData.userId)
    }
    const result = await mongodb.GET_DB().collection(CARD_COLLECTION_NAME).findOneAndUpdate(
      { _id: new ObjectId(cardId) },
      /**
       * Đẩy 1 comment mới vào array comment của card
       * - trong js ngược lại vs push (thêm phần tử vào cuối mảng) là unshift (thêm phần tử vào đầu mảng)
       * - nhưng trong mongoDB thì chỉ có push thôi nên muốn làm như unshift, thì phải bọc data vào array để trong each và chỉ đinh position là 0 để nó thêm vào đầu mảng
       * - tất nhiên push vào cuối mảng cũng được xong khi lấy data trả về cho fe bên service thì mình lộn ngược cái mảng lại là được
       */
      { $push: { comments: { $each: [commentDataBeforeAdd], $position: 0 } } },
      { returnDocument: 'after' } //có cái này để nó trả về document mới đã được update
    )
    return result
  } catch (error) {
    throw new Error(error)
  }
}

const updateMembers = async (cardId, incomingMemberInfo) => {
  try {
    // lọc field
    Object.keys(incomingMemberInfo).forEach(field => {
      if (INVALID_UPDATE_FIELDS.includes(field)) {
        delete incomingMemberInfo[field]
      }
    })
    let updateCondition = {}
    if (incomingMemberInfo.action === CARD_MEMBER_ACTIONS.ADD) {
      updateCondition = { $push: { memberIds: new ObjectId(incomingMemberInfo.userId) } }
    }
    if (incomingMemberInfo.action === CARD_MEMBER_ACTIONS.REMOVE) {
      updateCondition = { $pull: { memberIds: new ObjectId(incomingMemberInfo.userId) } }
    }
    const result = await mongodb.GET_DB().collection(CARD_COLLECTION_NAME).findOneAndUpdate(
      { _id: new ObjectId(cardId) },
      updateCondition,
      { returnDocument: 'after' } //có cái này để nó trả về document mới đã được update
    )
    return result
  } catch (error) {
    throw new Error(error)
  }
}

const pullMemberIdsFromAllCards = async (boardId, memberId) => {
  try {
    const result = await mongodb.GET_DB().collection(CARD_COLLECTION_NAME).updateMany(
      { boardId: new ObjectId(boardId) },
      { $pull: { memberIds: new ObjectId(memberId) } }
    )
    return result
  } catch (error) {
    throw new Error(error)
  }
}

const pullCommentsFromAllCards = async (boardId, memberId) => {
  try {
    const result = await mongodb.GET_DB().collection(CARD_COLLECTION_NAME).updateMany(
      { boardId: new ObjectId(boardId) },
      // Lọc và xóa mọi comment trong mảng comments có userId khớp với memberId
      {
        $pull: {
          comments: {
            userId: new ObjectId(memberId)
          }
        }
      }
    )
    return result
  } catch (error) {
    throw new Error(error)
  }
}

export const cardModel = {
  CARD_COLLECTION_NAME,
  CARD_COLLECTION_SCHEMA,
  createNew,
  findOneById,
  updateCard,
  deleteAllCardsByColumnId,
  unshiftNewComment,
  updateMembers,
  pullMemberIdsFromAllCards,
  pullCommentsFromAllCards
}
