import express from "express";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { CatStore, ValidationError } from "./store.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Build the Express app. The store is injected so tests can use an
 * in-memory instance while the server uses a file-backed one.
 */
export function createApp({ store } = {}) {
  const app = express();
  const catStore = store ?? new CatStore(join(__dirname, "..", "data", "cats.json"));

  app.use(express.json());
  app.use(express.static(join(__dirname, "..", "public")));

  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", cats: catStore.list().length });
  });

  app.get("/api/cats", (_req, res) => {
    res.json(catStore.list());
  });

  app.get("/api/cats/:id", (req, res) => {
    const cat = catStore.get(req.params.id);
    if (!cat) return res.status(404).json({ error: "cat not found" });
    res.json(cat);
  });

  app.post("/api/cats", (req, res) => {
    try {
      const cat = catStore.create(req.body ?? {});
      res.status(201).json(cat);
    } catch (err) {
      if (err instanceof ValidationError) {
        return res.status(400).json({ error: err.message });
      }
      throw err;
    }
  });

  app.patch("/api/cats/:id", (req, res) => {
    try {
      const cat = catStore.update(req.params.id, req.body ?? {});
      if (!cat) return res.status(404).json({ error: "cat not found" });
      res.json(cat);
    } catch (err) {
      if (err instanceof ValidationError) {
        return res.status(400).json({ error: err.message });
      }
      throw err;
    }
  });

  app.delete("/api/cats/:id", (req, res) => {
    const removed = catStore.remove(req.params.id);
    if (!removed) return res.status(404).json({ error: "cat not found" });
    res.status(204).end();
  });

  return app;
}
