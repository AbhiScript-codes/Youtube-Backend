import mongoose, {isValidObjectId} from "mongoose"
import {Comment} from "../models/comment.model.js"
import {Video} from "../models/video.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asynHandler} from "../utils/asynHandler.js"

const getVideoComments = asynHandler(async (req, res) => {
    // get videoId from params, page and limit from query
    // validate videoId and check the video exists
    // aggregate comments of that video with owner details
    // paginate and return

    const {videoId} = req.params
    const page = parseInt(req.query.page) || 1
    const limit = parseInt(req.query.limit) || 10

    if(!isValidObjectId(videoId)){
        throw new ApiError(400, "Invalid video id")
    }

    const video = await Video.findById(videoId)

    if(!video || (!video.isPublished && !video.owner.equals(req.user._id))){
        throw new ApiError(404, "Video not found")
    }

    const commentsAggregate = Comment.aggregate([
        {
            $match: {
                video: new mongoose.Types.ObjectId(videoId)
            }
        },
        {
            $sort: {
                createdAt: -1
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
    ])

    const comments = await Comment.aggregatePaginate(commentsAggregate, {page, limit})

    return res
    .status(200)
    .json(new ApiResponse(200, comments, "Comments fetched successfully"))
})

const addComment = asynHandler(async (req, res) => {
    // get videoId from params and content from body
    // validate both and check the video exists
    // create comment with logged in user as owner
    // return res

    const {videoId} = req.params
    const {content} = req.body

    if(!isValidObjectId(videoId)){
        throw new ApiError(400, "Invalid video id")
    }

    if(typeof content !== "string" || !content.trim()){
        throw new ApiError(400, "Comment content is required")
    }

    const video = await Video.findById(videoId)

    if(!video || (!video.isPublished && !video.owner.equals(req.user._id))){
        throw new ApiError(404, "Video not found")
    }

    const comment = await Comment.create({
        content: content.trim(),
        video: videoId,
        owner: req.user._id
    })

    if(!comment){
        throw new ApiError(500, "Something went wrong while adding the comment")
    }

    return res
    .status(201)
    .json(new ApiResponse(201, comment, "Comment added successfully"))
})

const updateComment = asynHandler(async (req, res) => {
    // get commentId from params and content from body
    // validate both and find the comment
    // only the owner can update
    // save and return res

    const {commentId} = req.params
    const {content} = req.body

    if(!isValidObjectId(commentId)){
        throw new ApiError(400, "Invalid comment id")
    }

    if(typeof content !== "string" || !content.trim()){
        throw new ApiError(400, "Comment content is required")
    }

    const comment = await Comment.findById(commentId)

    if(!comment){
        throw new ApiError(404, "Comment not found")
    }

    if(!comment.owner.equals(req.user._id)){
        throw new ApiError(403, "You are not allowed to edit this comment")
    }

    comment.content = content.trim()
    await comment.save()

    return res
    .status(200)
    .json(new ApiResponse(200, comment, "Comment updated successfully"))
})

const deleteComment = asynHandler(async (req, res) => {
    // get commentId from params
    // validate and find the comment
    // only the owner can delete
    // delete and return res

    const {commentId} = req.params

    if(!isValidObjectId(commentId)){
        throw new ApiError(400, "Invalid comment id")
    }

    const comment = await Comment.findById(commentId)

    if(!comment){
        throw new ApiError(404, "Comment not found")
    }

    if(!comment.owner.equals(req.user._id)){
        throw new ApiError(403, "You are not allowed to delete this comment")
    }

    await comment.deleteOne()

    return res
    .status(200)
    .json(new ApiResponse(200, {_id: commentId}, "Comment deleted successfully"))
})

export {
    getVideoComments,
    addComment,
    updateComment,
    deleteComment
}
