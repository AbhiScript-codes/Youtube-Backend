import { v2 as cloudinary } from "cloudinary"
import fs from "fs"

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
})

const uploadOnCloudinary = async (localFilePath) => {
  try {
    if (!localFilePath) return null

    const response = await cloudinary.uploader.upload(localFilePath, {
      resource_type: "auto",
    })

    return response
  } catch (error) {
    console.log("UPLOAD FAILED:", error.message, error.http_code)
    return null
  } finally {
    // Always remove the temp file, whether upload succeeded or failed
    if (localFilePath && fs.existsSync(localFilePath)) {
      fs.unlinkSync(localFilePath)
    }
  }
}

// "https://res.cloudinary.com/demo/image/upload/v1699999999/folder/abc123.jpg" -> "folder/abc123"
const getPublicIdFromUrl = (url) => {
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+)\.[^./]+$/)
  return match ? match[1] : null
}

const deleteFromCloudinary = async (url, resourceType = "image") => {
  try {
    if (!url) return null
    const publicId = getPublicIdFromUrl(url)
    if (!publicId) return null

    return await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
    })
  } catch (error) {
    // Cleanup failure shouldn't fail the user's request
    console.error("Cloudinary delete failed:", error.message)
    return null
  }
}

export { uploadOnCloudinary, deleteFromCloudinary }