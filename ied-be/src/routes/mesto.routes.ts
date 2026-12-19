import { Router } from "express";
import { getMesta } from "../services/mesto.service";

const router = Router();

router.get("/all", async (_req, res) => {
  const result = await getMesta();
  res.json(result || []);
});

export default router;
