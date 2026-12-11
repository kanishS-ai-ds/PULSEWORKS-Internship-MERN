import express from "express";
import { createStudent, students } from "../data/store.js";

const router = express.Router();

router.get("/", (req, res) => {
  res.json(students);
});

router.post("/", (req, res) => {
  const { name, email } = req.body ?? {};
  if (
    typeof name !== "string" ||
    name.trim() === "" ||
    typeof email !== "string" ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return res.status(400).json({ error: "A name and valid email are required" });
  }

  const student = createStudent({ name: name.trim(), email: email.trim() });
  return res.status(201).json(student);
});

export default router;