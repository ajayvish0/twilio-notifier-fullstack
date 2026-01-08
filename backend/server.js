const express = require("express");
require("dotenv").config();

const connectDB = require("./config/db");
const callRoutes = require("./routes/callRoutes");
const cors = require("cors");

connectDB();

const app = express();
app.use(cors({ origin: true, credentials: true }));
app.use(express.urlencoded({ extended: false }));
app.use(express.json());

app.use("/api/call", callRoutes);

app.get("/", (req, res) => res.send("Express + Cloudflare Tunnel OK"));
const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0", () => {
  console.log("Server running on http://127.0.0.1:3000");
});
