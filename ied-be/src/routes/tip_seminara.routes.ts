import { Router } from "express";
import { DeleteTipSeminaraQuerySchema, TipSeminaraSchema } from "ied-shared";
import { validateRequestBody } from "../middleware/validateSchema";
import {
  createTipSeminara,
  deleteTipSeminara,
  getAllTipSeminara,
  renameTipSeminara,
} from "../services/tip_seminara.service";

const router = Router();

router.get("/", async (_req, res) => {
  res.json(await getAllTipSeminara());
});

router.post("/", validateRequestBody(TipSeminaraSchema), async (req, res) => {
  res.status(201).json(await createTipSeminara(req.body));
});

router.put("/:id", validateRequestBody(TipSeminaraSchema), async (req, res) => {
  res.json(await renameTipSeminara(req.params.id, req.body));
});

router.delete("/:id", async (req, res) => {
  const { zamenaId } = DeleteTipSeminaraQuerySchema.parse(req.query);
  await deleteTipSeminara(req.params.id, zamenaId);
  res.status(204).end();
});

export default router;
