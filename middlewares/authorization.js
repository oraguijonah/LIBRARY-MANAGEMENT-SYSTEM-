const jwt = require("jsonwebtoken");

exports.checkLibrarianOrAdmin = async (req, res, next) => {
  try {
    if (!req.headers.authorization) {
      return res.status(401).json({ message: "Login action required" });
    }
    const token = req.headers.authorization.split(" ")[1];
    jwt.verify(token, process.env.jwtSecret, (err, result) => {
      if (err) {
        return res.status(401).json({ message: "Session expired, kindly login again" });
      }
      req.user = {
        id: result.id,
        role: result.role,
      };
      if (req.user.role !== "librarian" && req.user.role !== "admin") {
        return res.status(403).json({
          message: "You are not allowed to access this resource",
        });
      }
      next();
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
