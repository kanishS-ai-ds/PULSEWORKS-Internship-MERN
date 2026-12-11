import request from "supertest";
import app from "../server.js";

const createdCollegeIds = [];

async function createCollege() {
  const response = await request(app)
    .post("/api/colleges")
    .send({ studentName: "Arjun", studentRollNo: "25AD080" });

  expect(response.status).toBe(201);
  createdCollegeIds.push(response.body.id);
  return response.body;
}

afterEach(async () => {
  for (const id of createdCollegeIds.splice(0)) {
    await request(app).delete(`/api/colleges/${id}`);
  }
});

test("GET returns all records", async () => {
  const college = await createCollege();

  const response = await request(app).get("/api/colleges");

  expect(response.status).toBe(200);
  expect(response.body).toContainEqual(college);
});

test("POST adds a student record", async () => {
  const college = {
    studentName: "Kanish",
    studentRollNo: "25AD089",
  };

  const response = await request(app).post("/api/colleges").send(college);

  expect(response.status).toBe(201);
  expect(response.body).toMatchObject(college);
  expect(response.body).toHaveProperty("id");
  createdCollegeIds.push(response.body.id);

  const invalidResponse = await request(app)
    .post("/api/colleges")
    .send({ studentName: "Missing Roll Number" });
  expect(invalidResponse.status).toBe(400);
});

test("PUT updates an existing college", async () => {
  const college = await createCollege();
  const changes = {
    studentName: "Updated Student",
    studentRollNo: "Updated Roll No",
  };

  const response = await request(app)
    .put(`/api/colleges/${college.id}`)
    .send(changes);

  expect(response.status).toBe(200);
  expect(response.body).toMatchObject({ id: college.id, ...changes });
});

test("DELETE removes an existing college", async () => {
  const college = await createCollege();

  const response = await request(app).delete(`/api/colleges/${college.id}`);
  const listResponse = await request(app).get("/api/colleges");

  expect(response.status).toBe(204);
  expect(listResponse.body.some((record) => record.id === college.id)).toBe(false);
});
