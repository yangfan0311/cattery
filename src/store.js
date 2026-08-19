import { randomUUID } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

const VALID_STATUSES = new Set(["available", "reserved", "adopted"]);

/**
 * A tiny JSON-file backed store for cats. Chosen over a native DB so the
 * environment has no compiled dependencies and boots cleanly from a build.
 */
export class CatStore {
  constructor(filePath) {
    this.filePath = filePath;
    this.cats = [];
    this.#load();
  }

  #load() {
    if (this.filePath && existsSync(this.filePath)) {
      try {
        this.cats = JSON.parse(readFileSync(this.filePath, "utf8"));
      } catch {
        this.cats = [];
      }
    }
  }

  #persist() {
    if (!this.filePath) return;
    mkdirSync(dirname(this.filePath), { recursive: true });
    writeFileSync(this.filePath, JSON.stringify(this.cats, null, 2));
  }

  list() {
    return [...this.cats].sort((a, b) => a.name.localeCompare(b.name));
  }

  get(id) {
    return this.cats.find((cat) => cat.id === id) ?? null;
  }

  create({ name, breed, age, status, notes }) {
    if (!name || typeof name !== "string" || !name.trim()) {
      throw new ValidationError("name is required");
    }
    if (age !== undefined && (typeof age !== "number" || age < 0)) {
      throw new ValidationError("age must be a non-negative number");
    }
    if (status !== undefined && !VALID_STATUSES.has(status)) {
      throw new ValidationError(
        `status must be one of: ${[...VALID_STATUSES].join(", ")}`,
      );
    }

    const cat = {
      id: randomUUID(),
      name: name.trim(),
      breed: breed?.trim() || "Unknown",
      age: age ?? null,
      status: status ?? "available",
      notes: notes?.trim() || "",
      createdAt: new Date().toISOString(),
    };
    this.cats.push(cat);
    this.#persist();
    return cat;
  }

  update(id, changes) {
    const cat = this.get(id);
    if (!cat) return null;
    if (changes.status !== undefined && !VALID_STATUSES.has(changes.status)) {
      throw new ValidationError(
        `status must be one of: ${[...VALID_STATUSES].join(", ")}`,
      );
    }
    Object.assign(cat, changes);
    this.#persist();
    return cat;
  }

  remove(id) {
    const index = this.cats.findIndex((cat) => cat.id === id);
    if (index === -1) return false;
    this.cats.splice(index, 1);
    this.#persist();
    return true;
  }
}

export class ValidationError extends Error {}
