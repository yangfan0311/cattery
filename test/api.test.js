import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../src/app.js";
import { CatStore } from "../src/store.js";

function appWithMemoryStore() {
  // filePath undefined => store keeps data in memory only.
  return createApp({ store: new CatStore() });
}

test("health endpoint reports ok", async () => {
  const res = await request(appWithMemoryStore()).get("/api/health");
  assert.equal(res.status, 200);
  assert.equal(res.body.status, "ok");
  assert.equal(res.body.cats, 0);
});

test("creating and listing a cat", async () => {
  const app = appWithMemoryStore();

  const created = await request(app)
    .post("/api/cats")
    .send({ name: "Mittens", breed: "Tabby", age: 3 });
  assert.equal(created.status, 201);
  assert.equal(created.body.name, "Mittens");
  assert.equal(created.body.status, "available");
  assert.ok(created.body.id);

  const list = await request(app).get("/api/cats");
  assert.equal(list.status, 200);
  assert.equal(list.body.length, 1);
  assert.equal(list.body[0].name, "Mittens");
});

test("rejects a cat without a name", async () => {
  const res = await request(appWithMemoryStore())
    .post("/api/cats")
    .send({ breed: "Persian" });
  assert.equal(res.status, 400);
  assert.match(res.body.error, /name is required/);
});

test("updating status and deleting a cat", async () => {
  const app = appWithMemoryStore();

  const created = await request(app).post("/api/cats").send({ name: "Shadow" });
  const id = created.body.id;

  const updated = await request(app)
    .patch(`/api/cats/${id}`)
    .send({ status: "adopted" });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.status, "adopted");

  const removed = await request(app).delete(`/api/cats/${id}`);
  assert.equal(removed.status, 204);

  const missing = await request(app).get(`/api/cats/${id}`);
  assert.equal(missing.status, 404);
});

test("rejects an invalid status", async () => {
  const app = appWithMemoryStore();
  const created = await request(app).post("/api/cats").send({ name: "Luna" });
  const res = await request(app)
    .patch(`/api/cats/${created.body.id}`)
    .send({ status: "sleeping" });
  assert.equal(res.status, 400);
});
