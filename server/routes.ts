
import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get(api.captures.list.path, async (req, res) => {
    const captures = await storage.getCaptures();
    res.json(captures);
  });

  app.post(api.captures.create.path, async (req, res) => {
    try {
      const input = api.captures.create.input.parse(req.body);
      const capture = await storage.createCapture(input);
      res.status(201).json(capture);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  return httpServer;
}
