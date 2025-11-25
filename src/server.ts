import express from "express";
import mysql from "mysql2/promise";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const pool = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  port: Number(process.env.DB_PORT),
});

const port = process.env.PORT || 3000;

// Get all todos
app.get("/todos", async (_, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM todos ORDER BY id DESC");
    res.json({ todos: rows });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// Add new todo
app.post("/todos", async (req, res) => {
  const { title } = req.body;
  if (!title) return res.status(400).json({ error: "Title required" });
  try {
    const [result] = await pool.query("INSERT INTO todos (title) VALUES (?)", [title]);
    res.json({ message: "Todo added", id: (result as any).insertId });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// Update todo
app.put("/todos/:id", async (req, res) => {
  const { id } = req.params;
  const { title, completed } = req.body;
  try {
    await pool.query(
      "UPDATE todos SET title = COALESCE(?, title), completed = COALESCE(?, completed) WHERE id = ?",
      [title, completed, id]
    );
    res.json({ message: "Todo updated" });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

// Delete todo
app.delete("/todos/:id", async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query("DELETE FROM todos WHERE id = ?", [id]);
    res.json({ message: "Todo deleted" });
  } catch (err) {
    res.status(500).json({ error: (err as Error).message });
  }
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
