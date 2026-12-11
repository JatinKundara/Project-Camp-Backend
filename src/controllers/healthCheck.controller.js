import { ApiRespose } from "../utils/api-response.js";
import { asyncHandler } from "../utils/async-handler.js";

// const healthcheck = (req, res, next) => {
//   try {
//     res
//       .status(200)
//       .json(new ApiRespose(200, { message: "Server is running properply" }))
//   } catch (error) {
//     next(error)
//   }
// }

const healthcheck = asyncHandler(async (req, res, next) => {
  res
    .status(200)
    .json(new ApiRespose(200, { message: "Server is running properply" }))
})

export { healthcheck }