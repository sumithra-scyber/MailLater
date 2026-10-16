const express = require("express");
const cors = require("cors");

const app = express();

const PORT = 5000;

// Allow requests from our React frontend
app.use(
  cors({
    origin: "http://localhost:5173",
  })
);

app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.send("Welcome to the MailLater backend!");
});

// Health-check API route
app.get("/api/health", (req, res) => {
  res.json({
    success: true,
    message: "MailLater API is running!",
    project: "MailLater",
  });
});

app.listen(PORT, () => {
  console.log(`MailLater server running on port ${PORT}`);
});