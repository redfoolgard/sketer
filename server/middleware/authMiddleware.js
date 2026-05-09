// middleware/authMiddleware.js
import jwt from "jsonwebtoken";

export function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) return res.sendStatus(401);

  jwt.verify(token, "secretKeyJWT", (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user; // simpan payload ke request
    next();
  });
}
