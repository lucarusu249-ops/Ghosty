require("dotenv").config();
const express = require("express");
const cors = require("cors");
const fs = require("fs");

const app = express();
app.use(express.json());
app.use(cors());
app.use(express.static("public"));

const USERS_FILE = "users.json";

function loadUsers() {
  if (!fs.existsSync(USERS_FILE)) {
    fs.writeFileSync(USERS_FILE, "[]");
  }
  const data = fs.readFileSync(USERS_FILE);
  return JSON.parse(data);
}

function saveUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

app.post("/register", (req, res) => {
  const { email, password } = req.body;
  let users = loadUsers();

  if (users.find(u => u.email === email)) {
    return res.json({ success: false, message: "User already exists" });
  }

  const newUser = {
    id: Date.now(),
    email,
    password,
    role: "user",
    activeSession: false
  };

  users.push(newUser);
  saveUsers(users);

  res.json({ success: true, message: "Account created" });
});

app.post("/login", (req, res) => {
  const { email, password } = req.body;
  let users = loadUsers();

  const user = users.find(u => u.email === email && u.password === password);

  if (!user) {
    return res.json({ success: false, message: "Invalid credentials" });
  }

  if (user.activeSession) {
    return res.json({ success: false, message: "Account already active elsewhere" });
  }

  user.activeSession = true;
  saveUsers(users);

  res.json({ success: true, role: user.role });
});

app.post("/logout", (req, res) => {
  const { email } = req.body;
  let users = loadUsers();

  const user = users.find(u => u.email === email);
  if (user) {
    user.activeSession = false;
    saveUsers(users);
  }

  res.json({ success: true });
});

app.post("/upgrade", (req, res) => {
  const { email, code } = req.body;
  let users = loadUsers();

  const user = users.find(u => u.email === email);
  if (!user) return res.json({ success: false });

  if (code === "VIP2026") {
    user.role = "vip";
    saveUsers(users);
    return res.json({ success: true, message: "Upgraded to VIP" });
  }

  res.json({ success: false, message: "Invalid promo code" });
});

app.get("/users", (req, res) => {
  const users = loadUsers();
  res.json(users);
});

app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
