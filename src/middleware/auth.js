import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import { UsersStore } from "../stores/users.store.js";

export const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization || "";
  const token = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token)
    return res.status(401).json({ message: "Missing Authorization header" });
  try {
    const decoded = jwt.verify(token, env.JWT_SECRET);
    const user = UsersStore.findById(decoded.id);
    if (!user) return res.status(401).json({ message: "User not found" });
    req.user = {
      id: user.id,
      role: user.role,
      name: user.name,
      email: user.email,
    };
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
};
