import  request  from "supertest";
import app from "../server.js";


test("GET all students", async () => {
    const response = await request(app).get("/api/students");
    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);

}   
);

test("POST a new student", async () => {
    const newStudent = {
        name: "Kanish",
        email: "kanish@example.com"
    };
    const response = await request(app).post("/api/students").send(newStudent);
    expect(response.status).toBe(201);
    expect(response.body).toHaveProperty("id");
    expect(response.body.name).toBe(newStudent.name);
    expect(response.body.email).toBe(newStudent.email);
});
