/**
 * Fallback 404 handler for unmatched routes.
 */
export function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

/**
 * Centralized Express error handler.
 */
export function errorHandler(err, req, res, _next) {
  if (err?.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Malformed JSON payload.",
    });
  }

  if (err?.code === "ER_DUP_ENTRY") {
    return res.status(409).json({
      success: false,
      message: "A student with that roll number or email already exists.",
    });
  }

  if (err?.code === "ER_NO_SUCH_TABLE") {
    return res.status(500).json({
      success: false,
      message: "Database table 'students' does not exist. Run database/schema.sql first.",
    });
  }

  const statusCode = err?.statusCode || 500;
  return res.status(statusCode).json({
    success: false,
    message: err?.message || "Internal server error.",
  });
}
