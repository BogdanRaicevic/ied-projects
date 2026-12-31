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

router.get("/", async (_req, res) => {
  res.json(await getAllRadnaMesta());
});

router.post("/", validateRequestBody(RadnoMestoSchema), async (req, res) => {
  res.status(201).json(await createRadnoMesto(req.body));
});

router.put(
  "/:id",
  validateRequestBody(RadnoMestoUpdateSchema),
  async (req, res) => {
    res.json(await renameRadnoMesto(req.params.id, req.body));
  },
);

router.delete("/:id", async (req, res) => {
  const { zamenaId } = DeleteRadnoMestoQuerySchema.parse(req.query);
  await deleteRadnoMesto(req.params.id, zamenaId);
  res.status(204).end();
});

export default router;
