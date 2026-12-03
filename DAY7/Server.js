



require("dotenv").config();
const express = require("express");
const { connect } = require("mongoose");
const cors = require("cors");
const userRoutes = require("./Routes/UserRoutes");
const middleware = require("./middleware/logger");


const app = express();

app.use(cors());
app.use(express.json());
app.use(middleware);
app.use("/api/users", userRoutes);

connect(process.env.MONGODB_URI)
  .then(() => {
    const port = process.env.PORT || 5000;
    app.listen(port, () => {
      console.log(`Server started on port ${port}`);
    });
  })
  .catch((error) => {
    console.error("Could not connect to MongoDB:", error);
  });

  
