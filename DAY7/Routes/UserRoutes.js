const express = require("express");
const User = require("../Models/UserModel");
const checkRole = require("../middleware/checkRole");

const router = express.Router();

// Create a user.
router.post("/", async (req, res) => {
  const user = new User(req.body);
  await user.save();
  res.json(user);
});

// Get all users.
router.get("/", async (req, res) => {
  const users = await User.find();
  res.json(users);
});

// Get one user by ID.
router.get("/:id", async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  res.json(user);
});

// Update a user by ID.
router.put("/:id", async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  res.json(user);
});

// Delete a user by ID.
router.delete("/:id",checkRole, async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }
  res.json({ message: "User deleted" });
});

module.exports = router;