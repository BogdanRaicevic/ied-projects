import { Router } from "express";
import {
  DeleteRadnoMestoQuerySchema,
  RadnoMestoSchema,
  RadnoMestoUpdateSchema,
} from "ied-shared";
import { validateRequestBody } from "../middleware/validateSchema";
import {
  createRadnoMesto,
  deleteRadnoMesto,
  getAllRadnaMesta,
  renameRadnoMesto,
} from "../services/radno_mesto.service";

const router = Router();

const ERRORS = {
  not_found: [404, "Radno mesto nije pronađeno"],
  protected: [409, "Ovo radno mesto ne može da se menja ni briše"],
  invalid_parent: [
    400,
    "Nadređeno radno mesto mora postojati i ne sme biti ono samo ili njegovo podređeno",
  ],
  duplicate: [409, "Radno mesto sa tim nazivom već postoji"],
  has_children: [
    409,
    "Radno mesto ima podređena; prvo njih premestite ili obrišite",
  ],
  invalid_zamena: [400, "Zamena mora biti drugo postojeće radno mesto"],
} as const;

router.get("/", async (_req, res) => {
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

router.put(
  "/:id",
  validateRequestBody(RadnoMestoUpdateSchema),
  async (req, res) => {
    const result = await renameRadnoMesto(req.params.id, req.body);
    if (typeof result === "string") {
      const [status, message] = ERRORS[result];
      res.status(status).json({ message });
      return;
    }
    res.json(result);
  },
);

router.delete("/:id", async (req, res) => {
  const { zamenaId } = DeleteRadnoMestoQuerySchema.parse(req.query);
  const result = await deleteRadnoMesto(req.params.id, zamenaId);
  if (result !== "deleted") {
    const [status, message] = ERRORS[result];
    res.status(status).json({ message });
    return;
  }
  res.status(204).end();
});

export default router;
