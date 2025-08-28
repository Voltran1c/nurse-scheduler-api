import { v4 as uuid } from "uuid";
import bcrypt from "bcryptjs";

const users = [];

users.push({
  id: uuid(),
  name: "Head Nurse Jane",
  email: "head@example.com",
  passwordHash: "$2a$10$.2lWm4kqv0a8Z3Jr7q4Zy.W8qvXk9iJ9w3hF3z3V9iWmZ0q1q8N2y",
  role: "head_nurse",
});

export const UsersStore = {
  getAll: () => users,

  findByEmail: (email) =>
    users.find((u) => u.email.toLowerCase() === email.toLowerCase()),

  findById: (id) => users.find((u) => u.id === id),

  create: async ({ name, email, password, role }) => {
    const passwordHash = await bcrypt.hash(password, 10);
    const user = { id: uuid(), name, email, passwordHash, role };
    users.push(user);
    return user;
  },
};
