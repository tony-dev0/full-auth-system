import rateLimiter from "express-rate-limit";

export const loginLimiter = rateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5,
  message: "Too many login attempts, please try again later",
});

export const resetLimiter = rateLimiter({
  windowMs: 15 * 60 * 1000,
  max: 3,
  message: "Too many password reset requests, please try again later",
});

export const verifyToken = (req, res, next) => {
  const token = req.cookies._actok;
  if (!token)
    return res.status(401).json({ verified: false, message: "TokenNotValid" });

  jwt.verify(token, process.env.JWT, (err, user) => {
    if (err) {
      return res
        .status(401)
        .json({ verified: false, message: "TokenNotValid" });
    }
    req.userId = user.id;
    next();
  });
};

export const authorize = (roles) => {
  return async (req, res, next) => {
    const user = await User.findOne({ _id: req.userId });
    if (!user || !roles.includes(user?.role)) {
      return res.status(403).json({ message: "You don't have the permission" });
    }
    next();
  };
};
