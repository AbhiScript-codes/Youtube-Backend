
import {ApiResponse} from "../utils/ApiResponse.js"
import {asynHandler} from "../utils/asynHandler.js"


const healthcheck = asynHandler(async (req, res) => {
    // return OK status with a success message

    return res
    .status(200)
    .json(
        new ApiResponse(
            200,
            {
                status: "OK"
            },
            "Server is running successfully"
        )
    )
})


export {
    healthcheck
}

