import { Router } from "express";
import { getBrendovi } from "../services/brend.service";

const router = Router();

router.get("/", async (_req, res) => {
  res.json(await getBrendovi());
});

export default router;
