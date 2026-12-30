import { Router } from "express";
import {
  CreatePrijavaSchema,
  ExtendedSearchSeminarZod,
  FirmaSeminarSearchParamsSchema,
  NoShowSchema,
  SeminarFormSchema,
  TransferPrijavaSchema,
  UpdateSeminarSchema,
} from "ied-shared";
import { z } from "zod";
import { createAuditMiddleware } from "../middleware/audit";
import { validateRequestBody } from "../middleware/validateSchema";
import { Seminar } from "../models/seminar.model";
import {
  createPrijava,
  createSeminar,
  deletePrijava,
  deleteSeminar,
  getAllSeminars,
  getSeminarById,
  searchFirmaSeminars,
  searchSeminars,
  setNoShow,
  transferPrijava,
  updateSeminar,
} from "../services/seminar.service";

const router = Router();
const seminariAudit = createAuditMiddleware(Seminar);

router.post(
  "/create",
  seminariAudit,
  validateRequestBody(SeminarFormSchema),
  async (req, res) => {
    const seminar = await createSeminar(req.body);
    res.status(201).json(seminar);
  },
);

router.post(
  "/update/:id",
  seminariAudit,
  validateRequestBody(UpdateSeminarSchema),
  async (req, res) => {
    const { id } = req.params;
    const updatedSeminar = await updateSeminar(id, req.body);
    res.status(200).json(updatedSeminar);
  },
);

router.post(
  "/search",
  validateRequestBody(ExtendedSearchSeminarZod),
  async (req, res) => {
    const result = await searchSeminars(req.body);

    res.json(result);
  },
);

const FirmaSeminarQuerySchema = z.object({
  pageIndex: z.number().int().min(0),
  pageSize: z.number().int().min(1).max(100),
  queryParameters: FirmaSeminarSearchParamsSchema,
});

router.post(
  "/firma-seminari",
  validateRequestBody(FirmaSeminarQuerySchema),
  async (req, res) => {
    const { pageIndex, pageSize, queryParameters } = req.body;

    const firmaSeminari = await searchFirmaSeminars(
      pageIndex,
      pageSize,
      queryParameters,
    );
    res.status(200).json(firmaSeminari);
  },
);

router.get("/all-seminars", async (_req, res) => {
  const allSeminars = await getAllSeminars();
  res.status(200).json(allSeminars);
});

router.get("/:id", async (req, res) => {
  res.json(await getSeminarById(req.params.id));
});

router.post(
  "/create-prijava/:id",
  seminariAudit, // Apply audit middleware
  validateRequestBody(CreatePrijavaSchema),
  async (req, res) => {
    const { id } = req.params;
    const prijava = req.body;
    const response = await createPrijava(id, prijava);
    res.status(201).json(response);
  },
);

router.put(
  "/no-show/:id/:zaposleni_id",
  seminariAudit,
  validateRequestBody(NoShowSchema),
  async (req, res) => {
    const { id, zaposleni_id } = req.params;
    const seminar = await setNoShow(id, zaposleni_id, req.body.noShow);
    res.json(seminar);
  },
);

router.post(
  "/transfer-prijava/:id/:zaposleni_id",
  seminariAudit,
  validateRequestBody(TransferPrijavaSchema),
  async (req, res) => {
    const { id, zaposleni_id } = req.params;
    const seminar = await transferPrijava(
      id,
      zaposleni_id,
      req.body.seminar_id,
      req.body.prisustvo,
    );
    res.json(seminar);
  },
);

router.delete(
  "/delete-prijava/:id/:zaposleni_id",
  seminariAudit, // Apply audit middleware

  async (req, res) => {
    const { id: seminar_id, zaposleni_id } = req.params;
    const prijava = await deletePrijava(zaposleni_id, seminar_id);
    res.status(200).json(prijava);
  },
);

router.delete(
  "/delete/:id",
  seminariAudit, // Apply audit middleware
  async (req, res) => {
    const deletedSeminar = await deleteSeminar(req.params.id);
    res.status(200).json(deletedSeminar);
  },
);

export default router;
