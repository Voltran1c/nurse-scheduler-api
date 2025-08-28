import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";
import { LeaveRequestsStore } from "./stores/leaveRequests.store.js";

const app = express();

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(bodyParser.json());

const users = [
  {
    id: uuid(),
    name: "นางสาวหัวหน้า ใจดี",
    email: "head1@example.com",
    passwordHash: bcrypt.hashSync("1234", 10),
    role: "head_nurse",
  },
  {
    id: uuid(),
    name: "นางสาวช่วยหัวหน้า ใจดี",
    email: "nurse1@example.com",
    passwordHash: bcrypt.hashSync("1234", 10),
    role: "nurse",
  },
  {
    id: uuid(),
    name: "นางสาวสายใจ ใจดี",
    email: "saijai@example.com",
    passwordHash: bcrypt.hashSync("123456", 10),
    role: "nurse",
  },
  {
    id: uuid(),
    name: "นายสมชาย แสนดี",
    email: "somchai@example.com",
    passwordHash: bcrypt.hashSync("123456", 10),
    role: "nurse",
  },
  {
    id: uuid(),
    name: "นางสาวมาลี สวยงาม",
    email: "malee@example.com",
    passwordHash: bcrypt.hashSync("123456", 10),
    role: "nurse",
  },
];

let shiftAssignments = [];

app.post("/auth/register", async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({ success: false, message: "Missing fields" });
  }

  const existingUser = users.find((u) => u.email === email);
  if (existingUser) {
    return res
      .status(409)
      .json({ success: false, message: "Email already exists" });
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const newUser = { id: uuid(), name, email, passwordHash, role };
  users.push(newUser);

  const safeUsers = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
    role: newUser.role,
  };

  res.json({ success: true, message: "User registered successfully" });
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;
  const user = users.find((u) => u.email === email);

  if (!user) {
    return res
      .status(401)
      .json({ success: false, message: "Invalid credentials" });
  }

  const validPassword = await bcrypt.compare(password, user.passwordHash);
  if (!validPassword) {
    return res
      .status(401)
      .json({ success: false, message: "Invalid credentials" });
  }

  res.json({
    success: true,
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
  });
});

app.get("/api/users", (req, res) => {
  const safeUsers = users.map(({ id, name, email, role }) => ({
    id,
    name,
    email,
    role,
  }));
  res.json(safeUsers);
});

app.post("/api/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ success: true, message: "Logged out successfully" });
});

// shift_assignment
app.get("/api/shifts", (req, res) => {
  res.json(shiftAssignments);
});

app.post("/api/shifts", (req, res) => {
  const { nurseId, date, start_time, end_time } = req.body;

  if (!nurseId || !date || !start_time || !end_time) {
    return res.status(400).json({ success: false, message: "Missing fields" });
  }

  const newShift = { id: uuid(), nurseId, date, start_time, end_time };
  shiftAssignments.push(newShift);

  res.status(201).json({ success: true, shift: newShift });
});

// leaves status
app.get("/api/leaves", (req, res) => {
  res.json(LeaveRequestsStore.getAll());
});

app.post("/api/leaves", (req, res) => {
  const { shift_assignment_id, reason } = req.body;
  if (!shift_assignment_id || !reason) {
    return res.status(400).json({ success: false, message: "Missing fields" });
  }

  const newLeave = LeaveRequestsStore.create({ shift_assignment_id, reason });
  res.status(201).json({ success: true, leave: newLeave });
});

app.patch("/api/leaves/:id", (req, res) => {
  const { id } = req.params;
  const { status, approved_by } = req.body;
  if (!status)
    return res.status(400).json({ success: false, message: "Missing status" });

  const updatedLeave = LeaveRequestsStore.setStatus({
    id,
    status,
    approved_by,
  });
  if (!updatedLeave)
    return res.status(404).json({ success: false, message: "Leave not found" });

  res.json({ success: true, leave: updatedLeave });
});

export default app;
