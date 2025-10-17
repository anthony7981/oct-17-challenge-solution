class CustomError extends Error {
  constructor(message, code, cause) {
    super(message)
    this.name = this.constructor.name
    this.code = code
    this.cause = cause

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor)
    }
  }
}

class BadRequestError extends CustomError {
  constructor(message, cause) {
    super(message, 400, cause)
  }
}

class NotFoundError extends CustomError {
  constructor(message, cause) {
    super(message, 404, cause)
  }
}

class UnauthorizedError extends CustomError {
  constructor(message, cause) {
    super(message, 401, cause)
  }
}

class InternalServerError extends CustomError {
  constructor(message, cause) {
    super(message, 500, cause)
  }
}


module.exports = { CustomError, BadRequestError, NotFoundError, UnauthorizedError, InternalServerError }