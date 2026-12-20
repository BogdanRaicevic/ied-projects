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

const ERRORS = {
  not_found: [404, "Mesto nije pronađeno"],
  invalid_parent: [400, "Nadređeno mesto mora postojati i biti višeg tipa"],
  children_rank: [409, "Podređena mesta moraju biti nižeg tipa"],
  duplicate: [409, "Mesto sa tim nazivom već postoji pod istim nadređenim"],
  has_children: [
    409,
    "Mesto ima podređena mesta; prvo njih premestite ili obrišite",
  ],
  invalid_zamena: [400, "Zamena mora biti drugo postojeće mesto"],
} as const;

router.get("/", async (_req, res) => {
  const result = await getMesta();
  res.json(result || []);
});

router.post("/", validateRequestBody(MestoSchema), async (req, res) => {
  const result = await createMesto(req.body);
  if (typeof result === "string") {
    const [status, message] = ERRORS[result];
    res.status(status).json({ message });
    return;
  }
  res.status(201).json(result);
});

router.put("/:id", validateRequestBody(MestoSchema), async (req, res) => {
  const result = await updateMesto(req.params.id, req.body);
  if (typeof result === "string") {
    const [status, message] = ERRORS[result];
    res.status(status).json({ message });
    return;
  }
  res.json(result);
});

router.delete("/:id", async (req, res) => {
  const { zamenaId } = DeleteMestoQuerySchema.parse(req.query);
  const result = await deleteMesto(req.params.id, zamenaId);
  if (result !== "deleted") {
    const [status, message] = ERRORS[result];
    res.status(status).json({ message });
    return;
  }
  res.status(204).end();
});

export default router;
