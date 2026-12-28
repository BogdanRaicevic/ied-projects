import { Router } from "express";
import {
  DelatnostSchema,
  DelatnostUpdateSchema,
  DeleteDelatnostQuerySchema,
} from "ied-shared";
import { validateRequestBody } from "../middleware/validateSchema";
import {
  createDelatnost,
  deleteDelatnost,
  getAllDelatnosti,
  renameDelatnost,
} from "../services/delatnost.service";

const router = Router();

const ERRORS = {
  not_found: [404, "Delatnost nije pronađena"],
  protected: [409, "Ova delatnost ne može da se menja ni briše"],
  invalid_parent: [
    400,
    "Nadređena delatnost mora postojati i ne sme biti ona sama ili njena podređena",
  ],
  duplicate: [409, "Delatnost sa tim nazivom već postoji"],
  has_children: [
    409,
    "Delatnost ima podređene; prvo njih premestite ili obrišite",
  ],
  invalid_zamena: [400, "Zamena mora biti druga postojeća delatnost"],
} as const;

router.get("/", async (_req, res) => {
  const result = await getAllDelatnosti();
  res.json(result || []);
});

router.post("/", validateRequestBody(DelatnostSchema), async (req, res) => {
  const result = await createDelatnost(req.body);
  if (typeof result === "string") {
    const [status, message] = ERRORS[result];
    res.status(status).json({ message });
    return;
  }
  res.status(201).json(result);
});

router.put(
  "/:id",
  validateRequestBody(DelatnostUpdateSchema),
  async (req, res) => {
    const result = await renameDelatnost(req.params.id, req.body);
    if (typeof result === "string") {
      const [status, message] = ERRORS[result];
      res.status(status).json({ message });
      return;
    }
    res.json(result);
  },
);

router.delete("/:id", async (req, res) => {
  const { zamenaId } = DeleteDelatnostQuerySchema.parse(req.query);
  const result = await deleteDelatnost(req.params.id, zamenaId);
  if (result !== "deleted") {
    const [status, message] = ERRORS[result];
    res.status(status).json({ message });
    return;
  }
  res.status(204).end();
});

export default router;
