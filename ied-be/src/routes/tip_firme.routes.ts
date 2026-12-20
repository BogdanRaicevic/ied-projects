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

const ERRORS = {
  not_found: [404, "Tip firme nije pronađen"],
  protected: [409, "Ovaj tip firme ne može da se menja ni briše"],
  duplicate: [409, "Tip firme sa tim nazivom već postoji"],
  invalid_zamena: [400, "Zamena mora biti drugi postojeći tip firme"],
} as const;

router.get("/", async (_req, res) => {
  const result = await getAllTipoviFirme();
  res.json(result || []);
});

router.post("/", validateRequestBody(TipFirmeSchema), async (req, res) => {
  const result = await createTipFirme(req.body);
  if (typeof result === "string") {
    const [status, message] = ERRORS[result];
    res.status(status).json({ message });
    return;
  }
  res.status(201).json(result);
});

router.put("/:id", validateRequestBody(TipFirmeSchema), async (req, res) => {
  const result = await renameTipFirme(req.params.id, req.body);
  if (typeof result === "string") {
    const [status, message] = ERRORS[result];
    res.status(status).json({ message });
    return;
  }
  res.json(result);
});

router.delete("/:id", async (req, res) => {
  const { zamenaId } = DeleteTipFirmeQuerySchema.parse(req.query);
  const result = await deleteTipFirme(req.params.id, zamenaId);
  if (result !== "deleted") {
    const [status, message] = ERRORS[result];
    res.status(status).json({ message });
    return;
  }
  res.status(204).end();
});

export default router;
