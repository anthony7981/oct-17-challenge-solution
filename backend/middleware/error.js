const { CustomError, InternalServerError } = require("../utils/errors")

const errorHandler = (error, req, res, next) => {
  const isCustomError = error instanceof CustomError
  if (!isCustomError) {
    error = new InternalServerError("Unexpected error occurred. Please try again later.")
  }
  
  console.error(JSON.stringify(error))

  res.status(error.code).json({
    success: false,
    error_type: error.name,
    data: { message: error.message }
  })
}

module.exports = { errorHandler }