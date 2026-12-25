import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import express, { Router } from "express";
import { Types } from "mongoose";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import {
  errorWrapper,
  zodErrorHandler,
} from "../../src/middleware/errorWrapper";
import { findFirmaById } from "../../src/services/firma.service";

describe("ExpectedError sent through the error middleware", () => {
  let server: Server;
  const get = async (path: string) => {
    const { port } = server.address() as AddressInfo;
    const res = await fetch(`http://127.0.0.1:${port}${path}`);
    return { status: res.status, body: await res.json() };
  };

  beforeAll(async () => {
    vi.spyOn(console, "info").mockImplementation(() => {});
    const router = Router();
    router.get("/:id", async (req, res) => {
      res.json(await findFirmaById(req.params.id));
    });
    const app = express().use(router, zodErrorHandler, errorWrapper);
    server = app.listen(0, "127.0.0.1");
    await new Promise((resolve) => server.once("listening", resolve));
  });

  afterAll(() => {
    server.close();
    vi.restoreAllMocks();
  });

  it("answers 404 with the reason for a missing record", async () => {
    expect(await get(`/${new Types.ObjectId()}`)).toEqual({
      status: 404,
      body: { message: "Firma nije pronađena." },
    });
  });
});
