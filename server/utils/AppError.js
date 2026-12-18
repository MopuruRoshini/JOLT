class AppError extends Error {
  /**
   * @param {string} message Human-readable error message
   * @param {number} statusCode HTTP status code
   * @param {Array<{field?: string, message: string}>} [errors] Optional validation details
   */
  constructor(message, statusCode = 500, errors = undefined) {
    super(message);
    this.statusCode = statusCode;
    this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
    this.isOperational = true;
    this.errors = errors;
    Error.captureStackTrace(this, this.constructor);
  }
}

module.exports = AppError;
