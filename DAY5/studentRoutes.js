import express from "express";

const router = express.Router();

const students = [
    { id: 1, name: "Arun", department: "CSE" },
    { id: 2, name: "Rahul", department: "ECE" },
    { id: 3, name: "Priya", department: "IT" }
];
let nextId = students.reduce((highestId, student) => Math.max(highestId, student.id), 0) + 1;

function isValidStudent(body) {
    return body
        && typeof body.name === "string"
        && body.name.trim().length > 0
        && typeof body.department === "string"
        && body.department.trim().length > 0;
}

router.get("/", (req, res) => {
    res.json(students);
});

router.get("/:id", (req, res) => {
    const id = Number(req.params.id);
    const student = students.find((item) => item.id === id);

    if (!Number.isInteger(id) || id < 1 || !student) {
        return res.status(404).json({ message: "Student not found" });
    }

    res.json(student);
});

router.post("/", (req, res) => {
    if (!isValidStudent(req.body)) {
        return res.status(400).json({
            message: "Name and department are required and must be non-empty strings"
        });
    }

    const newStudent = {
        id: nextId++,
        name: req.body.name.trim(),
        department: req.body.department.trim()
    };

    students.push(newStudent);
    res.status(201).json(newStudent);
});

router.put("/:id", (req, res) => {
    const id = Number(req.params.id);
    const student = students.find((item) => item.id === id);

    if (!Number.isInteger(id) || id < 1 || !student) {
        return res.status(404).json({ message: "Student not found" });
    }

    if (!isValidStudent(req.body)) {
        return res.status(400).json({
            message: "Name and department are required and must be non-empty strings"
        });
    }

    student.name = req.body.name.trim();
    student.department = req.body.department.trim();
    res.json(student);
});

router.delete("/:id", (req, res) => {
    const id = Number(req.params.id);
    const index = students.findIndex((item) => item.id === id);

    if (!Number.isInteger(id) || id < 1 || index === -1) {
        return res.status(404).json({ message: "Student not found" });
    }

    students.splice(index, 1);
    res.status(204).end();
});

export default router;
