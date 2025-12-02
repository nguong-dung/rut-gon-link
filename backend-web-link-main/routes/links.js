import express from "express";
import { pool } from "../db.js";
import shortid from "shortid";

const router = express.Router();

// Lấy danh sách link
router.get("/", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM links ORDER BY id DESC");
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Rút gọn link
router.post("/shorten", async (req, res) => {
  const { original_url } = req.body;
  const short_code = shortid.generate();
  try {
    const result = await pool.query(
      "INSERT INTO links(original_url, short_code, clicks) VALUES($1,$2,0) RETURNING *",
      [original_url, short_code]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

// Redirect + tăng clicks + lưu IP
router.get("/:code", async (req, res) => {
  const { code } = req.params;
  const ip = req.ip;
  try {
    const linkRes = await pool.query(
      "SELECT * FROM links WHERE short_code=$1",
      [code]
    );
    if (!linkRes.rows.length) return res.status(404).send("Not found");

    const link = linkRes.rows[0];

    await pool.query("UPDATE links SET clicks = clicks + 1 WHERE id=$1", [
      link.id,
    ]);
    await pool.query("INSERT INTO visits(link_id, ip) VALUES($1, $2)", [
      link.id,
      ip,
    ]);

    res.redirect(link.original_url);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
