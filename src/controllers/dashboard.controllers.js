
import mongoose from "mongoose"
import {Video} from "../models/video.model.js"
import {Subscription} from "../models/subscription.model.js"
import {Like} from "../models/like.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asynHandler} from "../utils/asynHandler.js"


const getChannelStats = asynHandler(async (req, res) => {
    // get channelId from logged in user
    // get total videos and total views using aggregation
    // get total subscribers
    // get total likes on channel videos
    // return channel stats

    const channelId = req.user._id

    if(!mongoose.isValidObjectId(channelId)){
        throw new ApiError(400, "Invalid channel id")
    }

    const [videoStats, totalSubscribers] = await Promise.all([
        Video.aggregate([
            {
                $match: {
                    owner: new mongoose.Types.ObjectId(channelId)
                }
            },
            {
                $group: {
                    _id: null,
                    totalVideos: {
                        $sum: 1
                    },
                    totalViews: {
                        $sum: "$views"
                    },
                    videoIds: {
                        $push: "$_id"
                    }
                }
            }
        ]),

        Subscription.countDocuments({
            channel: channelId
        })
    ])

    const videoIds = videoStats[0]?.videoIds || []

    const totalLikes = await Like.countDocuments({
        video: {
            $in: videoIds
        }
    })

    const stats = {
        totalVideos: videoStats[0]?.totalVideos || 0,
        totalViews: videoStats[0]?.totalViews || 0,
        totalSubscribers,
        totalLikes
    }

    return res
    .status(200)
    .json(new ApiResponse(200, stats, "Channel stats fetched successfully"))
})


const getChannelVideos = asynHandler(async (req, res) => {
    // get channelId from logged in user
    // find all videos uploaded by that channel
    // sort videos by latest upload
    // return videos

    const channelId = req.user._id

    if(!mongoose.isValidObjectId(channelId)){
        throw new ApiError(400, "Invalid channel id")
    }

    const videos = await Video.find({
        owner: channelId
    }).sort({
        createdAt: -1
    })

    return res
    .status(200)
    .json(new ApiResponse(200, videos, "Channel videos fetched successfully"))
})


export {
    getChannelStats,
    getChannelVideos
}
