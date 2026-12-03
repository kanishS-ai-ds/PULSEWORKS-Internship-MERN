const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  age: { type: Number, required: true, min: 1 },
  role: { type: String, required: true, enum: ["student","admin"] },
});

module.exports = mongoose.model("User", userSchema);