import express from "express";
import { colleges, sessions, students, users } from "../data/store.js";

const router = express.Router();

function requireAuthentication(req, res, next) {
  const authorization = req.get("authorization") ?? "";
  const tokenMatch = authorization.match(/^Bearer ([a-f0-9]{64})$/i);
  const session = tokenMatch ? sessions.get(tokenMatch[1]) : undefined;

  if (!session || session.expiresAt <= Date.now()) {
    if (tokenMatch) {
      sessions.delete(tokenMatch[1]);
    }
    return res.status(401).json({ error: "Authentication required" });
  }

  const user = users.find((record) => record.id === session.userId);
  if (!user) {
    sessions.delete(tokenMatch[1]);
    return res.status(401).json({ error: "Authentication required" });
  }

  req.user = user;
  return next();
}

function getRecordCounts() {
  return {
    studentCount: students.length,
    collegeRecordCount: colleges.length,
  };
}

router.get("/dashboard", requireAuthentication, (req, res) => {
  return res.json({
    user: { name: req.user.name, email: req.user.email },
    summary: getRecordCounts(),
  });
});

router.get("/analytics", requireAuthentication, (req, res) => {
  return res.json(getRecordCounts());
});

export default router;
