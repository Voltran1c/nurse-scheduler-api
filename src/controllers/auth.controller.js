import { body, validationResult } from "express-validator";
import { registerUser, loginUser } from "../services/auth.service.js";

export const validateRegister = [
  body("name").isString().trim().notEmpty().withMessage("name is required"),
  body("email").isEmail().withMessage("Valid email required"),
  body("password").isLength({ min: 6 }).withMessage("Password min 6 chars"),
  body("role")
    .isIn(["nurse", "head_nurse"])
    .withMessage("role must be nurse or head_nurse"),
];

export const validateLogin = [
  body("email").isEmail(),
  body("password").isString().notEmpty(),
];

import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

export const register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty())
      return res.status(400).json({ errors: errors.array() });

    const { name, email, password, role } = req.body;
    const user = await registerUser({ name, email, password, role });

    const token = jwt.sign({ id: user.id, role: user.role }, env.JWT_SECRET, {
      expiresIn: "1d",
    });

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    res.status(201).json({ message: "Registered", token, user: safeUser });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password } = req.body;
    const user = await loginUser({ email, password });

    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user.id, role: user.role }, env.JWT_SECRET, {
      expiresIn: "1d",
    });

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };

    res.json({ message: "Logged in", token, user: safeUser });
  } catch (err) {
    next(err);
  }
};
