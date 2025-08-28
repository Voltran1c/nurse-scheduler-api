import bcrypt from "bcryptjs";
import { UsersStore } from "../stores/users.store.js";
import { signJwt } from "../utils/jwt.js";

export const registerUser = async ({ name, email, password, role }) => {
  const exists = UsersStore.findByEmail(email);
  if (exists) {
    const err = new Error("Email already registered");
    err.status = 409;
    throw err;
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const user = UsersStore.create({ name, email, passwordHash, role });
  return { id: user.id, name: user.name, email: user.email, role: user.role };
};

export const loginUser = async ({ email, password }) => {
  const user = UsersStore.findByEmail(email);
  if (!user) {
    const err = new Error("Invalid credentials");
    err.status = 401;
    throw err;
  }
  const ok = await bcrypt.compare(password, user.passwordHash);
  if (!ok) {
    const err = new Error("Invalid credentials");
    err.status = 401;
    throw err;
  }
  const token = signJwt({ id: user.id, role: user.role, name: user.name });
  return {
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  };
};
