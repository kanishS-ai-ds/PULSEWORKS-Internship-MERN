import request from "supertest";
import app from "../server.js";
import { resetStore } from "../data/store.js";

beforeEach(() => {
  resetStore();
});

async function registerAndLogin() {
  await request(app)
    .post("/api/auth/register")
    .send({ name: "Riley", email: "riley@example.com", password: "StrongPass123" })
    .expect(201);

  const response = await request(app)
    .post("/api/auth/login")
    .send({ email: "RILEY@example.com", password: "StrongPass123" })
    .expect(200);

  return response.body.accessToken;
}

test("register accepts valid details without exposing the password hash", async () => {
  const response = await request(app)
    .post("/api/auth/register")
    .send({ name: "  Riley  ", email: "Riley@Example.com", password: "StrongPass123" })
    .expect(201);

  expect(response.body.user).toMatchObject({
    name: "Riley",
    email: "riley@example.com",
  });
  expect(response.body.user).not.toHaveProperty("passwordHash");
});

test("register rejects invalid details and duplicate emails", async () => {
  await request(app)
    .post("/api/auth/register")
    .send({ name: "", email: "not-an-email", password: "short" })
    .expect(400);

  const user = { name: "Riley", email: "riley@example.com", password: "StrongPass123" };
  await request(app).post("/api/auth/register").send(user).expect(201);
  await request(app)
    .post("/api/auth/register")
    .send({ ...user, email: "RILEY@example.com" })
    .expect(409);
});

test("login accepts correct credentials and rejects invalid credentials", async () => {
  await request(app)
    .post("/api/auth/register")
    .send({ name: "Riley", email: "riley@example.com", password: "StrongPass123" })
    .expect(201);

  const login = await request(app)
    .post("/api/auth/login")
    .send({ email: "riley@example.com", password: "StrongPass123" })
    .expect(200);
  expect(login.body).toMatchObject({ tokenType: "Bearer" });
  expect(login.body.accessToken).toMatch(/^[a-f0-9]{64}$/);

  await request(app)
    .post("/api/auth/login")
    .send({ email: "riley@example.com", password: "WrongPass123" })
    .expect(401);
  await request(app).post("/api/auth/login").send({ email: "riley@example.com" }).expect(400);
});

test("dashboard requires authentication and reports current record counts", async () => {
  await request(app).get("/api/dashboard").expect(401);
  await request(app)
    .get("/api/dashboard")
    .set("Authorization", `Bearer ${"a".repeat(64)}`)
    .expect(401);

  const token = await registerAndLogin();
  await request(app)
    .post("/api/students")
    .send({ name: "Jordan", email: "jordan@example.com" })
    .expect(201);
  await request(app)
    .post("/api/colleges")
    .send({ studentName: "Jordan", studentRollNo: "25AD080" })
    .expect(201);

  const dashboard = await request(app)
    .get("/api/dashboard")
    .set("Authorization", `Bearer ${token}`)
    .expect(200);

  expect(dashboard.body).toEqual({
    user: { name: "Riley", email: "riley@example.com" },
    summary: { studentCount: 1, collegeRecordCount: 1 },
  });
});

test("analytics requires authentication and returns record counts", async () => {
  await request(app).get("/api/analytics").expect(401);

  const token = await registerAndLogin();
  const analytics = await request(app)
    .get("/api/analytics")
    .set("Authorization", `Bearer ${token}`)
    .expect(200);

  expect(analytics.body).toEqual({ studentCount: 0, collegeRecordCount: 0 });
});
