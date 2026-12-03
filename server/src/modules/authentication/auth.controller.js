const env = require("../../config/env");
const authService = require("./auth.service");
const { logAuditEvent } = require("../security/audit.service");
const {
  registerSchema,
  loginSchema,
  changePasswordSchema,
} = require("./auth.validation");

function handleValidation(schema, body) {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const error = new Error(parsed.error.issues[0]?.message || "Invalid input");
    error.statusCode = 400;
    throw error;
  }
  return parsed.data;
}

async function register(req, res, next) {
  try {
    const data = handleValidation(registerSchema, req.body);
    const user = await authService.registerUser(data);

    req.session.userId = user.id;

    res.status(201).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password, rememberMe } = handleValidation(loginSchema, req.body);
    const user = await authService.loginUser({ email, password });

    req.session.userId = user.id;
    if (rememberMe) {
      req.session.cookie.maxAge = env.rememberMeDays * 24 * 60 * 60 * 1000;
    } else {
      // Browser-session cookie when Remember Me is not selected
      req.session.cookie.expires = false;
    }

    res.json({
      success: true,
      user,
    });
    logAuditEvent({ userId: user.id, action: "login_success", ipAddress: req.ip });
  } catch (error) {
    logAuditEvent({ action: "login_failure", ipAddress: req.ip });
    next(error);
  }
}

async function logout(req, res, next) {
  try {
    if (!req.session) {
      return res.json({ success: true, message: "Logged out" });
    }

    req.session.destroy((err) => {
      if (err) {
        return next(err);
      }
      res.clearCookie("maillater.sid");
      return res.json({ success: true, message: "Logged out" });
    });
  } catch (error) {
    next(error);
  }
}

async function me(req, res, next) {
  try {
    const user = await authService.getUserById(req.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Session user no longer exists",
      });
    }

    res.json({
      success: true,
      user,
    });
    logAuditEvent({ userId: user.id, action: "login_success", ipAddress: req.ip });
  } catch (error) {
    logAuditEvent({ action: "login_failure", ipAddress: req.ip });
    next(error);
  }
}

async function changePassword(req, res, next) {
  try {
    const data = handleValidation(changePasswordSchema, req.body);
    await authService.changeUserPassword(req.userId, data);

    req.session.destroy((err) => {
      if (err) {
        return next(err);
      }
      res.clearCookie("maillater.sid");
      return res.json({
        success: true,
        message: "Password updated. Please log in again.",
      });
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login,
  logout,
  me,
  changePassword,
};
