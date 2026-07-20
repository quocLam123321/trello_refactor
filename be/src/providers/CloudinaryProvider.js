import { env } from '#~/config/environment.js'
import cloudinary from 'cloudinary'
import streamifier from 'streamifier'

// cấu hình cloudinary, version 2
const cloudinaryV2 = cloudinary.v2
cloudinaryV2.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET
})

// khởi tạo func upload file lên cloudinary
const streamUpload = (fileBuffer, folderName) => {
  return new Promise((resolve, reject) => {
    // tạo một luồng stream upload lên cloudinary
    const stream = cloudinaryV2.uploader.upload_stream({ folder: folderName }, (err, result) => {
      if (err) reject(err)
      else resolve(result)
    })
    // thực hiện upload luồng trên bằng lib streamifier
    streamifier.createReadStream(fileBuffer).pipe(stream)
  })
}

const deleteImage = (publicId) => {
  return new Promise((resolve, reject) => {
    cloudinaryV2.uploader.destroy(publicId, (err, result) => {
      if (err) reject(err)
      else resolve(result)
    })
  })
}

export const CloudinaryProvider = {
  streamUpload,
  deleteImage
}
