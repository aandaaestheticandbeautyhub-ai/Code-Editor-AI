import { Router, type IRouter } from "express";
import { requireAdmin } from "../middlewares/auth";
import { getAdminStats } from "../lib/db";

const router: IRouter = Router();

router.post("/admin/login", requireAdmin, (_req, res) => {
  res.json({ ok: true });
});

router.get("/admin/stats", requireAdmin, async (req, res) => {
  try {
    const stats = await getAdminStats();
    res.json(stats);
  } catch (err) {
    req.log.error({ err }, "Failed to fetch admin stats");
    res.status(500).json({ error: "Failed to fetch stats" });
  }
});

export default router;
