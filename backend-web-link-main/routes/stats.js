import express from "express";
import { pool } from "../db.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const totalLinksRes = await pool.query("SELECT COUNT(*) FROM links");
    const totalClicksRes = await pool.query("SELECT SUM(clicks) FROM links");
    const totalUsersRes = await pool.query(
      "SELECT COUNT(DISTINCT ip) FROM visits"
    );

    res.json({
      totalLinks: parseInt(totalLinksRes.rows[0].count),
      totalClicks: parseInt(totalClicksRes.rows[0].sum || 0),
      totalUsers: parseInt(totalUsersRes.rows[0].count),
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
