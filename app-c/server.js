const express = require("express");
const { Pool } = require("pg");
const app = express();


const pool = new Pool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME
});

app.get("/", async (req, res) => {
  try {
    const result = await pool.query(
        "SELECT id, first_name, last_name, created_at FROM people ORDER BY id ASC");
    
    let rows = result.rows.map(p => 
      `<tr>
        <td>${p.id}</td>
        <td>${p.created_at || 'NULL'}</td>
        <td>${p.first_name}</td>
        <td>${p.last_name}</td>
        <td>
          <form method="POST" action="/delete/${p.id}" >
            <button type="submit">X</button>
          </form>
        </td>
      </tr>`
    ).join("");

    res.send(`
      <h1>App C</h1>
        <table border="1">
          <thead>
            <tr>
              <th>ID</th>
              <th>Creation Time</th>
              <th>First Name</th>
              <th>Last Name</th>
              <th>Action</th>        
            </tr>
          </thead>
          <tbody>
              ${rows}
          </tbody>
        </table>
        <br>
        <a href="/">REFRESH LIST</a>
    `);
  } catch (err) {
    res.status(500).send("Database Error:" + err.message);
  }
});

app.post("/delete/:id", async (req, res) => {
    await pool.query(
        "DELETE FROM people WHERE id = $1", [req.params.id]
    );

    const remainingRecords = await pool.query(
        "SELECT COUNT(*) FROM people"
    );
    const count = remainingRecords.rows[0].count;

    res.send(`
        <h1>RECORD DELETION COMPLETED WITH SUCCESS</h1>
        <p><i>${count} records are remaining in list</i></p>
        <br>
        <a href="/">Back to the list</a>
        `);
});

app.listen(80);