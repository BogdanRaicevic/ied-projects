import { Router } from "express";
import { DeleteTipFirmeQuerySchema, TipFirmeSchema } from "ied-shared";
import { validateRequestBody } from "../middleware/validateSchema";
import {
  createTipFirme,
  deleteTipFirme,
  getAllTipoviFirme,
  renameTipFirme,
} from "../services/tip_firme.service";

const router = Router();

router.get("/", async (_req, res) => {
  res.json(await getAllTipoviFirme());
});

router.post("/", validateRequestBody(TipFirmeSchema), async (req, res) => {
  res.status(201).json(await createTipFirme(req.body));
});

router.put("/:id", validateRequestBody(TipFirmeSchema), async (req, res) => {
  res.json(await renameTipFirme(req.params.id, req.body));
});

router.delete("/:id", async (req, res) => {
  const { zamenaId } = DeleteTipFirmeQuerySchema.parse(req.query);
  await deleteTipFirme(req.params.id, zamenaId);
  res.status(204).end();
});

export default router;
