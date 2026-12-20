import { Router } from "express";
import { getMesta } from "../services/mesto.service";

const router = Router();

router.get("/", async (_req, res) => {
  const result = await getMesta();
  res.json(result || []);
});

export default router;
