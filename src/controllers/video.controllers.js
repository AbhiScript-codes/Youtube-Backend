import fs from "fs"
import mongoose, {isValidObjectId} from "mongoose"
import {Video} from "../models/video.model.js"
import {User} from "../models/user.model.js"
import {Like} from "../models/like.model.js"
import {Comment} from "../models/comment.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asynHandler} from "../utils/asynHandler.js"
import {uploadOnCloudinary, deleteFromCloudinary} from "../utils/cloudinary.js"

const MAX_LIMIT = 50

// escape user input before putting it inside a $regex
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

// multer saves files to disk before the controller runs,
// so remove them if we throw before uploading
const removeLocalFiles = (...paths) => {
    paths.forEach((path) => {
        if(path && fs.existsSync(path)) fs.unlinkSync(path)
    })
}

// validate id, find the video and check the logged in user owns it
const getOwnedVideo = async (videoId, userId, action) => {
    if(!isValidObjectId(videoId)){
        throw new ApiError(400, "Invalid video id")
    }

    const video = await Video.findById(videoId)

    if(!video){
        throw new ApiError(404, "Video not found")
    }

    if(!video.owner.equals(userId)){
        throw new ApiError(403, `You are not authorized to ${action} this video`)
    }

    return video
}

const getAllVideos = asynHandler(async (req, res) => {
    // get page, limit, query, sortBy, sortType and userId from query
    // build match stage (published only, search, owner)
    // sort with _id as tie-breaker so pagination is stable
    // get owner details
    // apply pagination
    // return res

    const {page = 1, limit = 10, query, sortBy = "createdAt", sortType = "desc", userId} = req.query

    const pageNumber = Math.max(1, parseInt(page) || 1)
    const limitNumber = Math.min(MAX_LIMIT, Math.max(1, parseInt(limit) || 10))

    if(query !== undefined && typeof query !== "string"){
        throw new ApiError(400, "Search query must be a string")
    }

    const matchStage = {
        isPublished: true
    }

    if(query?.trim()){
        const search = escapeRegex(query.trim())

        matchStage.$or = [
            {title: {$regex: search, $options: "i"}},
            {description: {$regex: search, $options: "i"}}
        ]
    }

    if(userId){
        if(!isValidObjectId(userId)){
            throw new ApiError(400, "Invalid user id")
        }

        matchStage.owner = new mongoose.Types.ObjectId(userId)
    }

    const allowedSortFields = ["createdAt", "views", "duration", "title"]
    const sortField = allowedSortFields.includes(sortBy) ? sortBy : "createdAt"
    const sortOrder = sortType === "asc" ? 1 : -1

    const pipeline = [
        {
            $match: matchStage
        },
        {
            $sort: {
                [sortField]: sortOrder,
                _id: sortOrder
            }
        },
        {
            $lookup: {
                from: "users",
                localField: "owner",
                foreignField: "_id",
                as: "owner",
                pipeline: [
                    {
                        $project: {
                            fullName: 1,
                            username: 1,
                            avatar: 1
                        }
                    }
                ]
            }
        },
        {
            $addFields: {
                owner: {
                    $first: "$owner"
                }
            }
        }
    ]

    const videos = await Video.aggregatePaginate(
        Video.aggregate(pipeline),
        {page: pageNumber, limit: limitNumber}
    )

    return res
    .status(200)
    .json(new ApiResponse(200, videos, "Videos fetched successfully"))
})

const publishAVideo = asynHandler(async (req, res) => {
    // get title and description from body
    // get video file and thumbnail from req.files
    // validate everything (remove temp files if invalid)
    // upload video and thumbnail to cloudinary
    // if one upload fails, delete the other one
    // create video in db
    // return res

    const {title, description} = req.body

    const videoFileLocalPath = req.files?.videoFile?.[0]?.path
    const thumbnailLocalPath = req.files?.thumbnail?.[0]?.path

    if(typeof title !== "string" || !title.trim() || typeof description !== "string" || !description.trim()){
        removeLocalFiles(videoFileLocalPath, thumbnailLocalPath)
        throw new ApiError(400, "Title and description are required")
    }

    if(!videoFileLocalPath || !thumbnailLocalPath){
        removeLocalFiles(videoFileLocalPath, thumbnailLocalPath)
        throw new ApiError(400, "Video file and thumbnail are required")
    }

    const [videoFile, thumbnail] = await Promise.all([
        uploadOnCloudinary(videoFileLocalPath),
        uploadOnCloudinary(thumbnailLocalPath)
    ])

    if(!videoFile?.url || !thumbnail?.url){
        if(videoFile?.url) await deleteFromCloudinary(videoFile.url, "video")
        if(thumbnail?.url) await deleteFromCloudinary(thumbnail.url)

        throw new ApiError(400, "Error while uploading video or thumbnail")
    }

    let video

    try {
        video = await Video.create({
            videoFile: videoFile.url,
            thumbnail: thumbnail.url,
            title: title.trim(),
            description: description.trim(),
            duration: videoFile.duration,
            owner: req.user._id
        })
    } catch (error) {
        await deleteFromCloudinary(videoFile.url, "video")
        await deleteFromCloudinary(thumbnail.url)
        throw new ApiError(500, "Something went wrong while publishing video")
    }

    return res
    .status(201)
    .json(new ApiResponse(201, video, "Video published successfully"))
})

const getVideoById = asynHandler(async (req, res) => {
    // get videoId from params and validate it
    // find video
    // unpublished videos are visible only to the owner
    // increment views
    // add to watch history of logged in user
    // populate owner details
    // return res

    const {videoId} = req.params

    if(!isValidObjectId(videoId)){
        throw new ApiError(400, "Invalid video id")
    }

    const video = await Video.findById(videoId)

    const isOwner = req.user?._id && video?.owner.equals(req.user._id)

    if(!video || (!video.isPublished && !isOwner)){
        throw new ApiError(404, "Video not found")
    }

    await Video.updateOne({_id: videoId}, {$inc: {views: 1}})
    video.views += 1

    if(req.user?._id){
        await User.findByIdAndUpdate(req.user._id, {
            $addToSet: {watchHistory: videoId}
        })
    }

    await video.populate("owner", "fullName username avatar")

    return res
    .status(200)
    .json(new ApiResponse(200, video, "Video fetched successfully"))
})

const updateVideo = asynHandler(async (req, res) => {
    // get videoId from params, title and description from body
    // find video and check ownership
    // validate the fields that were sent
    // upload new thumbnail if provided
    // save, then delete old thumbnail from cloudinary
    // return res

    const {videoId} = req.params
    const {title, description} = req.body
    const thumbnailLocalPath = req.file?.path

    let video

    try {
        video = await getOwnedVideo(videoId, req.user._id, "update")
    } catch (error) {
        removeLocalFiles(thumbnailLocalPath)
        throw error
    }

    if(title === undefined && description === undefined && !thumbnailLocalPath){
        throw new ApiError(400, "Provide at least one of title, description or thumbnail")
    }

    if(title !== undefined){
        if(typeof title !== "string" || !title.trim()){
            removeLocalFiles(thumbnailLocalPath)
            throw new ApiError(400, "Title cannot be empty")
        }

        video.title = title.trim()
    }

    if(description !== undefined){
        if(typeof description !== "string" || !description.trim()){
            removeLocalFiles(thumbnailLocalPath)
            throw new ApiError(400, "Description cannot be empty")
        }

        video.description = description.trim()
    }

    const oldThumbnailUrl = video.thumbnail

    if(thumbnailLocalPath){
        const thumbnail = await uploadOnCloudinary(thumbnailLocalPath)

        if(!thumbnail?.url){
            throw new ApiError(400, "Error while uploading thumbnail")
        }

        video.thumbnail = thumbnail.url
    }

    await video.save()

    if(thumbnailLocalPath){
        await deleteFromCloudinary(oldThumbnailUrl)
    }

    return res
    .status(200)
    .json(new ApiResponse(200, video, "Video updated successfully"))
})

const deleteVideo = asynHandler(async (req, res) => {
    // get videoId from params
    // find video and check ownership
    // delete video from db
    // delete video file and thumbnail from cloudinary
    // delete likes and comments of that video
    // return res

    const {videoId} = req.params

    const video = await getOwnedVideo(videoId, req.user._id, "delete")

    await video.deleteOne()

    await Promise.all([
        deleteFromCloudinary(video.videoFile, "video"),
        deleteFromCloudinary(video.thumbnail),
        Like.deleteMany({video: video._id}),
        Comment.deleteMany({video: video._id})
    ])

    return res
    .status(200)
    .json(new ApiResponse(200, {_id: videoId}, "Video deleted successfully"))
})

const togglePublishStatus = asynHandler(async (req, res) => {
    // get videoId from params
    // find video and check ownership
    // toggle isPublished and save
    // return res

    const {videoId} = req.params

    const video = await getOwnedVideo(videoId, req.user._id, "change publish status of")

    video.isPublished = !video.isPublished

    await video.save({validateBeforeSave: false})

    return res
    .status(200)
    .json(new ApiResponse(
        200,
        video,
        `Video ${video.isPublished ? "published" : "unpublished"} successfully`
    ))
})

export {
    getAllVideos,
    publishAVideo,
    getVideoById,
    updateVideo,
    deleteVideo,
    togglePublishStatus
}
