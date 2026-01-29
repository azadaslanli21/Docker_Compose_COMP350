const express = require("express");
const { Pool } = require("pg");

const app = express();
app.use(express.urlencoded({ extended: true }));

const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME
});

app.get("/", (req, res) => {
  res.send(`
    <h1>App B</h1>
    <form method="POST" action="/add">
      <input name="first" placeholder="First Name" required />
      <input name="last" placeholder="Last Name" required />
      <button type="submit">Add</button>
    </form>
  `);
});

app.post("/add", async (req, res) => {
  const first = req.body.first;
  const last = req.body.last;

  try {
    await pool.query(
      "INSERT INTO people (first_name, last_name) VALUES ($1, $2)",
      [first, last]
    );
    res.send("Added successfully<br><a href='/'>Back</a>");
  } catch (err) {
    res.send("Name already exists<br><a href='/'>Back</a>");
  }
});

app.listen(80);

