import { db } from "./db";

async function test() {
  try {
    const [rows] = await db.query("SELECT 1 AS result");
    console.log("DB connected:", rows);
  } catch (err) {
    console.error("DB connection failed:", err);
  } finally {
    process.exit();
  }
}

test();
