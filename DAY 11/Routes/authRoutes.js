import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import express from "express";
import { createUser, sessions, users } from "../data/store.js";

const router = express.Router();
const passwordLength = 64;
const sessionLifetimeMs = 60 * 60 * 1000;

function hashPassword(password, salt) {
  return scryptSync(password, salt, passwordLength).toString("hex");
}

function publicUser(user) {
  return { id: user.id, name: user.name, email: user.email };
}

router.post("/register", (req, res) => {
  const { name, email, password } = req.body ?? {};
  if (
    typeof name !== "string" ||
    name.trim() === "" ||
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
    typeof password !== "string" ||
    password.length < 8
  ) {
    return res.status(400).json({
      error: "Name, valid email, and a password of at least 8 characters are required",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (users.some((user) => user.email === normalizedEmail)) {
    return res.status(409).json({ error: "An account with this email already exists" });
  }

  const salt = randomBytes(16).toString("hex");
  const user = createUser({
    name: name.trim(),
    email: normalizedEmail,
    salt,
    passwordHash: hashPassword(password, salt),
  });
  return res.status(201).json({ user: publicUser(user) });
});

router.post("/login", (req, res) => {
  const { email, password } = req.body ?? {};
  if (typeof email !== "string" || typeof password !== "string") {
    return res.status(400).json({ error: "Email and password are required" });
  }

  const user = users.find((record) => record.email === email.trim().toLowerCase());
  if (
    !user ||
    !timingSafeEqual(
      Buffer.from(user.passwordHash, "hex"),
      Buffer.from(hashPassword(password, user.salt), "hex"),
    )
  ) {
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const accessToken = randomBytes(32).toString("hex");
  sessions.set(accessToken, {
    userId: user.id,
    expiresAt: Date.now() + sessionLifetimeMs,
  });
  return res.json({
    accessToken,
    tokenType: "Bearer",
    user: publicUser(user),
  });
});

export default router;
