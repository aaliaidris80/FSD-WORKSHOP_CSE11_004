require("dotenv").config();
const app = require("./app");
const { pool, initDatabase } = require("./config/db");

const PORT = process.env.PORT || 5000;
async function start() {
  try {
    await initDatabase();
    await pool.query("SELECT 1");
    console.log("MySQL connected and HRMS tables are ready");
    app.listen(PORT, () => console.log(`HRMS Express API listening on http://localhost:${PORT}`));
  } catch (error) {
    console.error("Startup failed:", error.message);
    process.exit(1);
  }
}
start();
