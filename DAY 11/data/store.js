export const students = [];
export const colleges = [];
export const users = [];
export const sessions = new Map();

let nextStudentId = 1;
let nextCollegeId = 1;
let nextUserId = 1;

export function createStudent({ name, email }) {
  const student = { id: nextStudentId++, name, email };
  students.push(student);
  return student;
}

export function createCollege({ studentName, studentRollNo }) {
  const college = {
    id: nextCollegeId++,
    studentName,
    studentRollNo,
  };
  colleges.push(college);
  return college;
}

export function createUser({ name, email, passwordHash, salt }) {
  const user = { id: nextUserId++, name, email, passwordHash, salt };
  users.push(user);
  return user;
}

export function resetStore() {
  students.splice(0, students.length);
  colleges.splice(0, colleges.length);
  users.splice(0, users.length);
  sessions.clear();
  nextStudentId = 1;
  nextCollegeId = 1;
  nextUserId = 1;
}
