
import {isValidObjectId} from "mongoose"
import {User} from "../models/user.model.js"
import {Subscription} from "../models/subscription.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asynHandler} from "../utils/asynHandler.js"


const toggleSubscription = asynHandler(async (req, res) => {
    // get channelId from params
    // validate channelId and check channel exists
    // prevent user from subscribing to their own channel
    // check if subscription already exists
    // if exists, remove subscription
    // otherwise, create subscription
    // return res

    const {channelId} = req.params

    if(!isValidObjectId(channelId)){
        throw new ApiError(400, "Invalid channel id")
    }

    const channel = await User.findById(channelId)

    if(!channel){
        throw new ApiError(404, "Channel not found")
    }

    if(channel._id.equals(req.user._id)){
        throw new ApiError(400, "You cannot subscribe to your own channel")
    }

    const existingSubscription = await Subscription.findOne({
        subscriber: req.user._id,
        channel: channelId
    })

    if(existingSubscription){
        await Subscription.findByIdAndDelete(existingSubscription._id)

        return res
        .status(200)
        .json(new ApiResponse(200, {isSubscribed: false}, "Channel unsubscribed successfully"))
    }

    const subscription = await Subscription.create({
        subscriber: req.user._id,
        channel: channelId
    })

    if(!subscription){
        throw new ApiError(500, "Something went wrong while subscribing to channel")
    }

    return res
    .status(200)
    .json(new ApiResponse(200, {isSubscribed: true}, "Channel subscribed successfully"))
})


// controller to return subscriber list of a channel
const getUserChannelSubscribers = asynHandler(async (req, res) => {
    // get channelId from params
    // validate channelId
    // check channel exists
    // find all subscribers of that channel
    // populate subscriber details
    // return res

    const {channelId} = req.params

    if(!isValidObjectId(channelId)){
        throw new ApiError(400, "Invalid channel id")
    }

    const channel = await User.findById(channelId)

    if(!channel){
        throw new ApiError(404, "Channel not found")
    }

    const subscribers = await Subscription.find({
        channel: channelId
    })
    .populate("subscriber", "fullName username avatar")
    .sort({createdAt: -1})

    return res
    .status(200)
    .json(new ApiResponse(200, subscribers, "Channel subscribers fetched successfully"))
})


// controller to return channel list to which user has subscribed
const getSubscribedChannels = asynHandler(async (req, res) => {
    // get subscriberId from params
    // validate subscriberId
    // check user exists
    // find all channels subscribed by that user
    // populate channel details
    // return res

    const {subscriberId} = req.params

    if(!isValidObjectId(subscriberId)){
        throw new ApiError(400, "Invalid subscriber id")
    }

    const user = await User.findById(subscriberId)

    if(!user){
        throw new ApiError(404, "User not found")
    }

    const subscribedChannels = await Subscription.find({
        subscriber: subscriberId
    })
    .populate("channel", "fullName username avatar")
    .sort({createdAt: -1})

    return res
    .status(200)
    .json(new ApiResponse(200, subscribedChannels, "Subscribed channels fetched successfully"))
})


export {
    toggleSubscription,
    getUserChannelSubscribers,
    getSubscribedChannels
}
