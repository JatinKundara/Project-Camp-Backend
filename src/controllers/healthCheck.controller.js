import { ApiRespose } from "../utils/api-response.js";

const healthcheck = (req, res, next) => {
  try {
    res
      .status(200)
      .json(new ApiRespose(200, { message: "Server is running properply" }))
  } catch (error) {
    next(error)
  }
}

export { healthcheck }