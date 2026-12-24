import { Router } from "express";
import {
  ContactTypeEnum,
  FirmaSchema,
  LastContactKomentarSchema,
  ParametriPretrageSchema,
  ZaposleniSchema,
} from "ied-shared";
import { z } from "zod";
import { createAuditMiddleware } from "../middleware/audit";
import { validateRequestBody } from "../middleware/validateSchema";
import { Firma } from "../models/firma.model";
import {
  create,
  createZaposleni,
  deleteFirmaById,
  deleteZaposleni,
  exportSearchedFirmaData,
  exportSearchedZaposleniData,
  findFirmaById,
  search,
  searchZaposleni,
  updateFirmaById,
  updateLastContact,
  updateZaposleni,
} from "../services/firma.service";
import { getClerkEmailFromRequest } from "../utils/utils";

const router = Router();
const firmaAudit = createAuditMiddleware(Firma);

const ExportRequestSchema = z.object({
  queryParameters: ParametriPretrageSchema,
});

// Ids come from the URL; zaposleni and last_contacted have their own routes.
const CreateFirmaSchema = FirmaSchema.omit({ _id: true, last_contacted: true });
const UpdateFirmaSchema = CreateFirmaSchema.omit({ zaposleni: true }).partial();
const CreateZaposleniSchema = ZaposleniSchema.omit({ _id: true });
const UpdateZaposleniSchema = CreateZaposleniSchema.partial();

const LastContactQuerySchema = z.object({ contactType: ContactTypeEnum });

const SearchRequestSchema = ExportRequestSchema.extend({
  pageIndex: z.number().int().min(0).default(0),
  // 100 is the largest page size the table offers.
  pageSize: z.number().int().min(1).max(100).default(10),
});

// table search
router.post(
  "/search",
  validateRequestBody(SearchRequestSchema),
  async (req, res) => {
    const { pageIndex, pageSize, queryParameters } = req.body;
    res.json(await search(queryParameters, pageIndex, pageSize));
  },
);

router.post(
  "/search-zaposleni",
  validateRequestBody(SearchRequestSchema),
  async (req, res) => {
    const { pageIndex, pageSize, queryParameters } = req.body;
    res.json(await searchZaposleni(queryParameters, pageIndex, pageSize));
  },
);

router.post(
  "/export-firma-data",
  validateRequestBody(ExportRequestSchema),
  async (req, res) => {
    const { queryParameters } = req.body;
    res.send(await exportSearchedFirmaData(queryParameters));
  },
);

router.post(
  "/export-zaposleni-data",
  validateRequestBody(ExportRequestSchema),
  async (req, res) => {
    const { queryParameters } = req.body;
    res.send(await exportSearchedZaposleniData(queryParameters));
  },
);

// create new zapolseni
router.post(
  "/:firmaId/zaposleni",
  firmaAudit,
  validateRequestBody(CreateZaposleniSchema),
  async (req, res) => {
    const { firmaId } = req.params;
    const updatedFirma = await createZaposleni(firmaId, req.body);
    res.status(200).json(updatedFirma);
  },
);

// update zaposleni
router.put(
  "/:firmaId/zaposleni/:zaposleniId",
  firmaAudit,
  validateRequestBody(UpdateZaposleniSchema),
  async (req, res) => {
    const { firmaId, zaposleniId } = req.params;
    const updatedFirma = await updateZaposleni(firmaId, zaposleniId, req.body);
    res.json(updatedFirma);
  },
);

router.delete(
  "/:firmaId/zaposleni/:zaposleniId",
  firmaAudit,
  async (req, res) => {
    const { firmaId, zaposleniId } = req.params;
    await deleteZaposleni(firmaId, zaposleniId);
    res.status(204).send();
  },
);

// Get firma
router.get("/:id", async (req, res) => {
  const { id } = req.params;
  const firma = await findFirmaById(id);
  if (!firma) {
    res.status(404).send("Firma not found");
    return;
  }
  res.json(firma);
});

// Delete firma
router.delete("/:id", firmaAudit, async (req, res) => {
  const firmaId = req.params.id;
  const firma = await deleteFirmaById(firmaId);
  if (!firma) {
    res.status(404).send("Firma not found");
    return;
  }
  res.json(firma);
});

// Create new firma
router.post(
  "/",
  firmaAudit,
  validateRequestBody(CreateFirmaSchema),
  async (req, res) => {
    const firma = await create(req.body);
    res.status(201).json(firma);
  },
);

// Update firma
router.put(
  "/:id",
  firmaAudit,
  validateRequestBody(UpdateFirmaSchema),
  async (req, res) => {
    const firmaId = req.params.id;
    const firma = await updateFirmaById(firmaId, req.body);
    if (firma) {
      res.json(firma);
    } else {
      res.status(404).send("Firma not found");
    }
  },
);

// add new contact to firma
router.put(
  "/:id/last-contact",
  firmaAudit,
  validateRequestBody(LastContactKomentarSchema.default({})),
  async (req, res) => {
    const { contactType } = LastContactQuerySchema.parse(req.query);
    const userEmail = await getClerkEmailFromRequest(req);
    // requireApiAuth already checked the session; a missing email means the Clerk lookup failed.
    if (!userEmail) {
      throw new Error("Could not resolve the caller's email from Clerk");
    }
    const firmaId = req.params.id;

    const updatedFirma = await updateLastContact({
      firmaId,
      userEmail,
      contactType,
      ...req.body,
    });
    if (updatedFirma) {
      res.status(200).json(updatedFirma);
    } else {
      res.status(404).send("Firma or zaposleni not found");
    }
  },
);

export default router;
