const express = require("express");

const app = express();

const PORT = 5000;

app.get("/", (req, res) => {
  res.send("Welcome to the MailFlow backend!");
});

app.listen(PORT, () => {
  console.log(`MailFlow server running on port ${PORT}`);
});