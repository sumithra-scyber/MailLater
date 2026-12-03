/**
 * Protects routes by requiring an authenticated server-side session.
 * Attaches req.userId from the session (never from client-supplied input).
 */
function requireAuth(req, res, next) {
  if (!req.session || !req.session.userId) {
    return res.status(401).json({
      success: false,
      message: "Authentication required",
    });
  }

  req.userId = req.session.userId;
  return next();
}

module.exports = { requireAuth };
