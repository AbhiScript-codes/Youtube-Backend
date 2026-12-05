
import {isValidObjectId} from "mongoose"
import {Tweet} from "../models/tweet.model.js"
import {User} from "../models/user.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asynHandler} from "../utils/asynHandler.js"


const createTweet = asynHandler(async (req, res) => {
    // get content from body
    // validate content
    // create tweet with logged in user as owner
    // return res

    const {content} = req.body

    if(typeof content !== "string" || !content.trim()){
        throw new ApiError(400, "Tweet content is required")
    }

    const tweet = await Tweet.create({
        content: content.trim(),
        owner: req.user._id
    })

    if(!tweet){
        throw new ApiError(500, "Something went wrong while creating tweet")
    }

    return res
    .status(201)
    .json(new ApiResponse(201, tweet, "Tweet created successfully"))
})


const getUserTweets = asynHandler(async (req, res) => {
    // get userId from params
    // validate userId and check user exists
    // find all tweets created by that user
    // sort tweets by latest
    // return res

    const {userId} = req.params

    if(!isValidObjectId(userId)){
        throw new ApiError(400, "Invalid user id")
    }

    const user = await User.findById(userId)

    if(!user){
        throw new ApiError(404, "User not found")
    }

    const tweets = await Tweet.find({
        owner: userId
    })
    .sort({
        createdAt: -1
    })

    return res
    .status(200)
    .json(new ApiResponse(200, tweets, "User tweets fetched successfully"))
})


const updateTweet = asynHandler(async (req, res) => {
    // get tweetId from params and content from body
    // validate tweetId and content
    // find tweet and check if it exists
    // only owner can update tweet
    // update content and save
    // return res

    const {tweetId} = req.params
    const {content} = req.body

    if(!isValidObjectId(tweetId)){
        throw new ApiError(400, "Invalid tweet id")
    }

    if(typeof content !== "string" || !content.trim()){
        throw new ApiError(400, "Tweet content is required")
    }

    const tweet = await Tweet.findById(tweetId)

    if(!tweet){
        throw new ApiError(404, "Tweet not found")
    }

    if(!tweet.owner.equals(req.user._id)){
        throw new ApiError(403, "You are not allowed to update this tweet")
    }

    tweet.content = content.trim()

    await tweet.save()

    return res
    .status(200)
    .json(new ApiResponse(200, tweet, "Tweet updated successfully"))
})


const deleteTweet = asynHandler(async (req, res) => {
    // get tweetId from params
    // validate tweetId
    // find tweet and check if it exists
    // only owner can delete tweet
    // delete tweet
    // return res

    const {tweetId} = req.params

    if(!isValidObjectId(tweetId)){
        throw new ApiError(400, "Invalid tweet id")
    }

    const tweet = await Tweet.findById(tweetId)

    if(!tweet){
        throw new ApiError(404, "Tweet not found")
    }

    if(!tweet.owner.equals(req.user._id)){
        throw new ApiError(403, "You are not allowed to delete this tweet")
    }

    await tweet.deleteOne()

    return res
    .status(200)
    .json(new ApiResponse(200, {_id: tweetId}, "Tweet deleted successfully"))
})


export {
    createTweet,
    getUserTweets,
    updateTweet,
    deleteTweet
}
