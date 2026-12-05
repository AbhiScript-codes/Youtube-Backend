
import mongoose, {isValidObjectId} from "mongoose"
import {Like} from "../models/like.model.js"
import {Video} from "../models/video.model.js"
import {Comment} from "../models/comment.model.js"
import {Tweet} from "../models/tweet.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asynHandler} from "../utils/asynHandler.js"


const toggleVideoLike = asynHandler(async (req, res) => {
    // get videoId from params
    // validate videoId
    // check if the user already liked the video
    // if liked, remove the like
    // otherwise, create a new like
    // return res

    const {videoId} = req.params

    if(!isValidObjectId(videoId)){
        throw new ApiError(400, "Invalid video id")
    }

    if(!await Video.exists({_id: videoId})){
        throw new ApiError(404, "Video not found")
    }

    const existingLike = await Like.findOne({
        video: videoId,
        likedBy: req.user._id
    })

    if(existingLike){
        await Like.findByIdAndDelete(existingLike._id)

        return res
        .status(200)
        .json(new ApiResponse(200, {isLiked: false}, "Video like removed successfully"))
    }

    const like = await Like.create({
        video: videoId,
        likedBy: req.user._id
    })

    if(!like){
        throw new ApiError(500, "Something went wrong while liking the video")
    }

    return res
    .status(200)
    .json(new ApiResponse(200, {isLiked: true}, "Video liked successfully"))
})


const toggleCommentLike = asynHandler(async (req, res) => {
    // get commentId from params
    // validate commentId
    // check if the user already liked the comment
    // if liked, remove the like
    // otherwise, create a new like
    // return res

    const {commentId} = req.params

    if(!isValidObjectId(commentId)){
        throw new ApiError(400, "Invalid comment id")
    }

    if(!await Comment.exists({_id: commentId})){
        throw new ApiError(404, "Comment not found")
    }

    const existingLike = await Like.findOne({
        comment: commentId,
        likedBy: req.user._id
    })

    if(existingLike){
        await Like.findByIdAndDelete(existingLike._id)

        return res
        .status(200)
        .json(new ApiResponse(200, {isLiked: false}, "Comment like removed successfully"))
    }

    const like = await Like.create({
        comment: commentId,
        likedBy: req.user._id
    })

    if(!like){
        throw new ApiError(500, "Something went wrong while liking the comment")
    }

    return res
    .status(200)
    .json(new ApiResponse(200, {isLiked: true}, "Comment liked successfully"))
})


const toggleTweetLike = asynHandler(async (req, res) => {
    // get tweetId from params
    // validate tweetId
    // check if the user already liked the tweet
    // if liked, remove the like
    // otherwise, create a new like
    // return res

    const {tweetId} = req.params

    if(!isValidObjectId(tweetId)){
        throw new ApiError(400, "Invalid tweet id")
    }

    if(!await Tweet.exists({_id: tweetId})){
        throw new ApiError(404, "Tweet not found")
    }

    const existingLike = await Like.findOne({
        tweet: tweetId,
        likedBy: req.user._id
    })

    if(existingLike){
        await Like.findByIdAndDelete(existingLike._id)

        return res
        .status(200)
        .json(new ApiResponse(200, {isLiked: false}, "Tweet like removed successfully"))
    }

    const like = await Like.create({
        tweet: tweetId,
        likedBy: req.user._id
    })

    if(!like){
        throw new ApiError(500, "Something went wrong while liking the tweet")
    }

    return res
    .status(200)
    .json(new ApiResponse(200, {isLiked: true}, "Tweet liked successfully"))
})


const getLikedVideos = asynHandler(async (req, res) => {
    // get liked videos of the logged in user
    // match likes using likedBy
    // lookup video details
    // lookup video owner details
    // return liked videos

    const likedVideos = await Like.aggregate([
        {
            $match: {
                likedBy: new mongoose.Types.ObjectId(req.user._id),
                video: {
                    $ne: null
                }
            }
        },
        {
            $sort: {
                createdAt: -1
            }
        },
        {
            $lookup: {
                from: "videos",
                localField: "video",
                foreignField: "_id",
                as: "video",
                pipeline: [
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
            }
        },
        {
            $unwind: "$video"
        },
        {
            $replaceRoot: {
                newRoot: "$video"
            }
        }
    ])

    return res
    .status(200)
    .json(new ApiResponse(200, likedVideos, "Liked videos fetched successfully"))
})


export {
    toggleCommentLike,
    toggleTweetLike,
    toggleVideoLike,
    getLikedVideos
}
