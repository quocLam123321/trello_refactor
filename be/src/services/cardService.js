/* eslint-disable no-useless-catch */

import { cardModel } from '#~/models/cardModel.js'
import { columnModel } from '#~/models/columnModel.js'
import { CloudinaryProvider } from '#~/providers/CloudinaryProvider.js'

const createNew = async (body) => {
  try {
    const newCard = {
      ...body
    }

    const createdCard = await cardModel.createNew(newCard)
    // console.log('createdCard : ', createdCard)

    const card = await cardModel.findOneById(createdCard.insertedId)

    if (card) {
      //update cardOrderIds trong column
      await columnModel.pushCardOrderIds(card)
    }

    return card
  } catch (error) {
    throw error
  }
}

const update = async (id, body, cardCoverFile, userInfo) => {
  try {
    const updateData = {
      ...body,
      updatedAt: Date.now()
    }
    const currentCard = await cardModel.findOneById(id)

    let updatedCard = {}

    if (cardCoverFile) {
      // cloudinary
      // kiểm tra xem user đã có avt chưa
      if (currentCard.cover?.publicId) {
        // nếu có rồi thì ta phải xóa ảnh cũ trước khi upload mới
        await CloudinaryProvider.deleteImage(currentCard.cover.publicId)
      }
      const uploadResult = await CloudinaryProvider.streamUpload(cardCoverFile.buffer, 'card-covers')
      updatedCard = await cardModel.updateCard(id, {
        cover: {
          url: uploadResult.secure_url,
          publicId: uploadResult.public_id
        }
      })
    } else if (updateData.commentToAdd) {
      // tạo dữ liệu comment mới để thêm vào db
      const commentData = {
        ...updateData.commentToAdd,
        userId: userInfo._id,
        userEmail: userInfo.email,
        commentedAt: Date.now()
      }
      const updatedCard = await cardModel.unshiftNewComment(id, commentData)
      return updatedCard
    } else if (updateData.incomingMemberInfo) {
      // ADD hoặc REMOVE member khỏi card
      updatedCard = await cardModel.updateMembers(id, updateData.incomingMemberInfo)
    } else {
      // update chung title, des,...
      updatedCard = await cardModel.updateCard(id, updateData)
    }

    return updatedCard
  } catch (error) {
    throw error
  }
}

export const cardService = {
  createNew,
  update
}
