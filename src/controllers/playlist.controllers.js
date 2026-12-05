
import mongoose, {isValidObjectId} from "mongoose"
import {Playlist} from "../models/playlist.model.js"
import {Video} from "../models/video.model.js"
import {ApiError} from "../utils/ApiError.js"
import {ApiResponse} from "../utils/ApiResponse.js"
import {asynHandler} from "../utils/asynHandler.js"


const createPlaylist = asynHandler(async (req, res) => {
    // get name and description from body
    // validate both fields
    // create playlist with logged in user as owner
    // return res

    const {name, description} = req.body

    if(typeof name !== "string" || !name.trim() || typeof description !== "string" || !description.trim()){
        throw new ApiError(400, "Name and description are required")
    }

    const playlist = await Playlist.create({
        name: name.trim(),
        description: description.trim(),
        owner: req.user._id,
        video: []
    })

    if(!playlist){
        throw new ApiError(500, "Something went wrong while creating playlist")
    }

    return res
    .status(201)
    .json(new ApiResponse(201, playlist, "Playlist created successfully"))
})


const getUserPlaylists = asynHandler(async (req, res) => {
    // get userId from params
    // validate userId
    // get all playlists created by that user
    // return res

    const {userId} = req.params

    if(!isValidObjectId(userId)){
        throw new ApiError(400, "Invalid user id")
    }

    const playlists = await Playlist.aggregate([
        {
            $match: {
                owner: new mongoose.Types.ObjectId(userId)
            }
        },
        {
            $addFields: {
                totalVideos: {
                    $size: {
                        $ifNull: ["$video", []]
                    }
                }
            }
        },
        {
            $project: {
                name: 1,
                description: 1,
                totalVideos: 1,
                createdAt: 1
            }
        }
    ])

    return res
    .status(200)
    .json(new ApiResponse(200, playlists, "User playlists fetched successfully"))
})


const getPlaylistById = asynHandler(async (req, res) => {
    // get playlistId from params
    // validate playlistId
    // find playlist by id and get video and owner details
    // return res

    const {playlistId} = req.params

    if(!isValidObjectId(playlistId)){
        throw new ApiError(400, "Invalid playlist id")
    }

    const playlist = await Playlist.findById(playlistId)
    .populate("owner", "fullName username avatar")
    .populate("video")

    if(!playlist){
        throw new ApiError(404, "Playlist not found")
    }

    return res
    .status(200)
    .json(new ApiResponse(200, playlist, "Playlist fetched successfully"))
})


const addVideoToPlaylist = asynHandler(async (req, res) => {
    // get playlistId and videoId from params
    // validate both ids
    // check playlist and video exist
    // only playlist owner can add videos
    // add video to playlist
    // return res

    const {playlistId, videoId} = req.params

    if(!isValidObjectId(playlistId) || !isValidObjectId(videoId)){
        throw new ApiError(400, "Invalid playlist id or video id")
    }

    const playlist = await Playlist.findById(playlistId)

    if(!playlist){
        throw new ApiError(404, "Playlist not found")
    }

    if(!playlist.owner.equals(req.user._id)){
        throw new ApiError(403, "You are not allowed to modify this playlist")
    }

    const video = await Video.findById(videoId)

    if(!video){
        throw new ApiError(404, "Video not found")
    }

    const updatedPlaylist = await Playlist.findByIdAndUpdate(
        playlistId,
        {
            $addToSet: {
                video: videoId
            }
        },
        {
            new: true
        }
    )

    return res
    .status(200)
    .json(new ApiResponse(200, updatedPlaylist, "Video added to playlist successfully"))
})


const removeVideoFromPlaylist = asynHandler(async (req, res) => {
    // get playlistId and videoId from params
    // validate both ids
    // check playlist exists
    // only playlist owner can remove videos
    // remove video from playlist
    // return res

    const {playlistId, videoId} = req.params

    if(!isValidObjectId(playlistId) || !isValidObjectId(videoId)){
        throw new ApiError(400, "Invalid playlist id or video id")
    }

    const playlist = await Playlist.findById(playlistId)

    if(!playlist){
        throw new ApiError(404, "Playlist not found")
    }

    if(!playlist.owner.equals(req.user._id)){
        throw new ApiError(403, "You are not allowed to modify this playlist")
    }

    const updatedPlaylist = await Playlist.findByIdAndUpdate(
        playlistId,
        {
            $pull: {
                video: videoId
            }
        },
        {
            new: true
        }
    )

    return res
    .status(200)
    .json(new ApiResponse(200, updatedPlaylist, "Video removed from playlist successfully"))
})


const deletePlaylist = asynHandler(async (req, res) => {
    // get playlistId from params
    // validate playlistId
    // check playlist exists
    // only playlist owner can delete
    // delete playlist
    // return res

    const {playlistId} = req.params

    if(!isValidObjectId(playlistId)){
        throw new ApiError(400, "Invalid playlist id")
    }

    const playlist = await Playlist.findById(playlistId)

    if(!playlist){
        throw new ApiError(404, "Playlist not found")
    }

    if(!playlist.owner.equals(req.user._id)){
        throw new ApiError(403, "You are not allowed to delete this playlist")
    }

    await playlist.deleteOne()

    return res
    .status(200)
    .json(new ApiResponse(200, {_id: playlistId}, "Playlist deleted successfully"))
})


const updatePlaylist = asynHandler(async (req, res) => {
    // get playlistId from params and name, description from body
    // validate playlistId
    // check playlist exists
    // only playlist owner can update
    // update playlist details
    // return res

    const {playlistId} = req.params
    const {name, description} = req.body

    if(!isValidObjectId(playlistId)){
        throw new ApiError(400, "Invalid playlist id")
    }

    if(name !== undefined && (typeof name !== "string" || !name.trim())){
        throw new ApiError(400, "Playlist name cannot be empty")
    }

    if(description !== undefined && (typeof description !== "string" || !description.trim())){
        throw new ApiError(400, "Playlist description cannot be empty")
    }

    if(name === undefined && description === undefined){
        throw new ApiError(400, "At least one field is required to update")
    }

    const playlist = await Playlist.findById(playlistId)

    if(!playlist){
        throw new ApiError(404, "Playlist not found")
    }

    if(!playlist.owner.equals(req.user._id)){
        throw new ApiError(403, "You are not allowed to update this playlist")
    }

    if(name !== undefined){
        playlist.name = name.trim()
    }

    if(description !== undefined){
        playlist.description = description.trim()
    }

    await playlist.save()

    return res
    .status(200)
    .json(new ApiResponse(200, playlist, "Playlist updated successfully"))
})


export {
    createPlaylist,
    getUserPlaylists,
    getPlaylistById,
    addVideoToPlaylist,
    removeVideoFromPlaylist,
    deletePlaylist,
    updatePlaylist
}
