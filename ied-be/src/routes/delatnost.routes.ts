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

router.get("/", async (_req, res) => {
  res.json(await getAllDelatnosti());
});

router.post("/", validateRequestBody(DelatnostSchema), async (req, res) => {
  res.status(201).json(await createDelatnost(req.body));
});

router.put(
  "/:id",
  validateRequestBody(DelatnostUpdateSchema),
  async (req, res) => {
    res.json(await renameDelatnost(req.params.id, req.body));
  },
);

router.delete("/:id", async (req, res) => {
  const { zamenaId } = DeleteDelatnostQuerySchema.parse(req.query);
  await deleteDelatnost(req.params.id, zamenaId);
  res.status(204).end();
});

export default router;
