
export const inviteUserToBoardSocket = (socket) => {
  // Lắng nghe sự kiện khách yêu cầu nhận phòng
  socket.on('FE_USER_JOIN_ROOM', (userId) => {
    // Đưa kết nối socket này vào phòng riêng tên là userId
    socket.join(userId)
  })

  // Lắng nghe sự kiện gửi lời mời từ client
  socket.on('FE_USER_INVITED_TO_BOARD', (invitation) => {
    // Chỉ gửi lời mời đến phòng có tên trùng với ID người nhận (inviteeId)
    socket.to(invitation.inviteeId).emit('BE_USER_INVITED_TO_BOARD', invitation)
  })

  socket.on('FE_USER_RES_INVITATION', (invitation) => {
    // Gửi tín hiệu phản hồi trực tiếp vào Room của người mời (inviterId)
    socket.to(invitation.inviterId).emit('BE_USER_RES_INVITATION', invitation)
  })
}
