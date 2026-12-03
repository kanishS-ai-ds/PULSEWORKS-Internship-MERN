import express from "express";
import cookieParser from "cookie-parser";

const app = express();

// Middleware
app.use(cookieParser());

// 1. Create a cookie
app.get("/set-cookie", (req, res) => {
  res.cookie("username", "Karthik", {
    httpOnly: true,
    maxAge: 60 * 60 * 1000,
  });

  res.send("Cookie stored successfully!");
});

// 2. Read a cookie
app.get("/get-cookie", (req, res) => {
  const username = req.cookies.username;
  res.send(`Welcome ${username}`);
});

// 3. Delete a cookie
app.get("/delete-cookie", (req, res) => {
  res.clearCookie("username");
  res.send("Cookie deleted successfully!");
}); 

app.listen(3000, () => {
  console.log("Server is running on port 3000");
} );