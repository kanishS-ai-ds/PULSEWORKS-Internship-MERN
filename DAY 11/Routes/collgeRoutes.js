import express from "express";
import { colleges, createCollege } from "../data/store.js";

const router = express.Router();

function hasRequiredFields(college) {
  return (
    typeof college?.studentName === "string" &&
    college.studentName.trim() !== "" &&
    typeof college?.studentRollNo === "string" &&
    college.studentRollNo.trim() !== ""
  );
}

router.get("/", (req, res) => {
  res.json(colleges);
});

router.post("/", (req, res) => {
  if (!hasRequiredFields(req.body)) {
    return res.status(400).json({ error: "Student name and roll number are required" });
  }

  const college = createCollege({
    studentName: req.body.studentName.trim(),
    studentRollNo: req.body.studentRollNo.trim(),
  });
  return res.status(201).json(college);
});

router.put("/:id", (req, res) => {
  if (!hasRequiredFields(req.body)) {
    return res.status(400).json({ error: "Student name and roll number are required" });
  }

  const college = colleges.find((record) => record.id === Number(req.params.id));
  if (!college) {
    return res.status(404).json({ error: "College not found" });
  }

  college.studentName = req.body.studentName.trim();
  college.studentRollNo = req.body.studentRollNo.trim();
  return res.json(college);
});

router.delete("/:id", (req, res) => {
  const collegeIndex = colleges.findIndex(
    (record) => record.id === Number(req.params.id),
  );
  if (collegeIndex === -1) {
    return res.status(404).json({ error: "College not found" });
  }

  colleges.splice(collegeIndex, 1);
  return res.status(204).end();
});

export default router;
