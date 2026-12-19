import { Router } from "express";
import { DeleteRadnoMestoQuerySchema, RadnoMestoSchema } from "ied-shared";
import { validateRequestBody } from "../middleware/validateSchema";
import {
  createRadnoMesto,
  deleteRadnoMesto,
  getAllRadnaMesta,
  getAllRadnaMestaNames,
  renameRadnoMesto,
} from "../services/radno_mesto.service";
import { validateMongoId } from "../utils/utils";

const router = Router();

const ERRORS = {
  not_found: [404, "Radno mesto nije pronađeno"],
  protected: [409, "Ovo radno mesto ne može da se menja ni briše"],
  duplicate: [409, "Radno mesto sa tim nazivom već postoji"],
  invalid_zamena: [400, "Zamena mora biti drugo postojeće radno mesto"],
} as const;

router.get("/all-names", async (_req, res) => {
  const result = await getAllRadnaMestaNames();
  res.json(result || []);
});

router.get("/all", async (_req, res) => {
  const result = await getAllRadnaMesta();
  res.json(result || []);
});

router.post("/", validateRequestBody(RadnoMestoSchema), async (req, res) => {
  const result = await createRadnoMesto(req.body);
  if (typeof result === "string") {
    const [status, message] = ERRORS[result];
    res.status(status).json({ message });
    return;
  }
  res.status(201).json(result);
});

router.put("/:id", validateRequestBody(RadnoMestoSchema), async (req, res) => {
  validateMongoId(req.params.id);
  const result = await renameRadnoMesto(req.params.id, req.body);
  if (typeof result === "string") {
    const [status, message] = ERRORS[result];
    res.status(status).json({ message });
    return;
  }
  res.json(result);
});

router.delete("/:id", async (req, res) => {
  validateMongoId(req.params.id);
  const { radnoMestoId } = DeleteRadnoMestoQuerySchema.parse(req.query);
  if (radnoMestoId) validateMongoId(radnoMestoId);
  const result = await deleteRadnoMesto(req.params.id, radnoMestoId);
  if (result !== "deleted") {
    const [status, message] = ERRORS[result];
    res.status(status).json({ message });
    return;
  }
  res.status(204).end();
});

export default router;
