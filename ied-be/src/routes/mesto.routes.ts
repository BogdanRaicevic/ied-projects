import { Router } from "express";
import { DeleteMestoQuerySchema, MestoSchema } from "ied-shared";
import { validateRequestBody } from "../middleware/validateSchema";
import {
  createMesto,
  deleteMesto,
  getMesta,
  updateMesto,
} from "../services/mesto.service";

const router = Router();

router.get("/", async (_req, res) => {
  res.json(await getMesta());
});

router.post("/", validateRequestBody(MestoSchema), async (req, res) => {
  res.status(201).json(await createMesto(req.body));
});

router.put("/:id", validateRequestBody(MestoSchema), async (req, res) => {
  res.json(await updateMesto(req.params.id, req.body));
});

router.delete("/:id", async (req, res) => {
  const { zamenaId } = DeleteMestoQuerySchema.parse(req.query);
  await deleteMesto(req.params.id, zamenaId);
  res.status(204).end();
});

export default router;
