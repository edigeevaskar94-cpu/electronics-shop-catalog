const express = require("express");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/api/hello", (req, res) => {
  res.json({ message: "hello askar" });
});

app.listen(3000, () => console.log("Сервер на http://localhost:3000"));