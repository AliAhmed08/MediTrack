/**
 * Wraps an async route/controller function and forwards any thrown error
 * to Express's error-handling middleware, removing the need to repeat
 * try/catch blocks in every controller.
 *
 * @param {Function} fn - async function (req, res, next)
 * @returns {Function} wrapped Express request handler
 */
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

export default asyncHandler;
