const jwt = require("jsonwebtoken");

exports.authenticatedUser = async (req, res, next) => {
  try {
    if (!req.headers.authorization) {
      return res.status(401).json({ message: "Login action required" });
    }
    const token = req.headers.authorization.split(" ")[1];
    jwt.verify(token, process.env.jwtSecret, (err, result) => {
      if (err) {
        return res.status(401).json({ message: "Session expired, kindly login again" });
      }
      req.user = result.id;
      next();
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
