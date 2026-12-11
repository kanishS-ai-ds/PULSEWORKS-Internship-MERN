import express from "express";
import authRoutes from "./Routes/authRoutes.js";
import studentRoutes from "./Routes/studentRoutes.js";
import collegeRoutes from "./Routes/collgeRoutes.js";
import metricsRoutes from "./Routes/metricsRoutes.js";

const app = express();
app.use(express.json());
app.use("/api/auth", authRoutes);
app.use("/api/students", studentRoutes);
app.use("/api/colleges", collegeRoutes);
app.use("/api", metricsRoutes);

if (process.env.NODE_ENV !== "test") {
    app.listen(3000, () => {
        console.log("Server is running on port 3000");
    });
}

export default app;