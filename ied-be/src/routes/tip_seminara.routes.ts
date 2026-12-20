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

const ERRORS = {
  not_found: [404, "Tip seminara nije pronađen"],
  protected: [409, "Ovaj tip seminara ne može da se menja ni briše"],
  duplicate: [409, "Tip seminara sa tim nazivom već postoji"],
  invalid_zamena: [400, "Zamena mora biti drugi postojeći tip seminara"],
} as const;

router.get("/all-tip-seminara", async (_req, res) => {
  const result = await getAllTipSeminara();
  res.json(result || []);
});

router.post("/", validateRequestBody(TipSeminaraSchema), async (req, res) => {
  const result = await createTipSeminara(req.body);
  if (typeof result === "string") {
    const [status, message] = ERRORS[result];
    res.status(status).json({ message });
    return;
  }
  res.status(201).json(result);
});

router.put("/:id", validateRequestBody(TipSeminaraSchema), async (req, res) => {
  const result = await renameTipSeminara(req.params.id, req.body);
  if (typeof result === "string") {
    const [status, message] = ERRORS[result];
    res.status(status).json({ message });
    return;
  }
  res.json(result);
});

router.delete("/:id", async (req, res) => {
  const { zamenaId } = DeleteTipSeminaraQuerySchema.parse(req.query);
  const result = await deleteTipSeminara(req.params.id, zamenaId);
  if (result !== "deleted") {
    const [status, message] = ERRORS[result];
    res.status(status).json({ message });
    return;
  }
  res.status(204).end();
});

export default router;
