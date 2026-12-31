import { Router } from "express";
import { getAllStanjaFirmi } from "../services/stanje_firme.service";

const router = Router();

router.get("/", async (_req, res) => {
  res.json(await getAllStanjaFirmi());
});

export default router;
