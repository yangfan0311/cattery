const listEl = document.getElementById("cat-list");
const emptyEl = document.getElementById("empty");
const countEl = document.getElementById("count");
const formEl = document.getElementById("cat-form");
const errorEl = document.getElementById("form-error");

const STATUS_CYCLE = ["available", "reserved", "adopted"];

async function api(path, options) {
  const res = await fetch(path, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok && res.status !== 204) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.error || `request failed (${res.status})`);
  }
  return res.status === 204 ? null : res.json();
}

function render(cats) {
  countEl.textContent = String(cats.length);
  emptyEl.classList.toggle("hidden", cats.length > 0);
  listEl.innerHTML = "";

  for (const cat of cats) {
    const li = document.createElement("li");
    li.className = "cat";

    const info = document.createElement("div");
    info.className = "info";
    const meta = [cat.breed, cat.age != null ? `${cat.age}y` : null, cat.notes]
      .filter(Boolean)
      .join(" · ");
    info.innerHTML = `<div class="name">${escapeHtml(cat.name)}</div>
      <div class="meta">${escapeHtml(meta) || "No details"}</div>`;

    const badge = document.createElement("span");
    badge.className = `badge ${cat.status}`;
    badge.textContent = cat.status;

    const actions = document.createElement("div");
    actions.className = "actions";

    const cycleBtn = document.createElement("button");
    cycleBtn.className = "icon-btn";
    cycleBtn.textContent = "Next status";
    cycleBtn.addEventListener("click", () => cycleStatus(cat));

    const delBtn = document.createElement("button");
    delBtn.className = "icon-btn danger";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => removeCat(cat.id));

    actions.append(cycleBtn, delBtn);
    li.append(info, badge, actions);
    listEl.append(li);
  }
}

function escapeHtml(value) {
  return String(value).replace(
    /[&<>"']/g,
    (ch) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch],
  );
}

async function refresh() {
  render(await api("/api/cats"));
}

async function cycleStatus(cat) {
  const next = STATUS_CYCLE[(STATUS_CYCLE.indexOf(cat.status) + 1) % STATUS_CYCLE.length];
  await api(`/api/cats/${cat.id}`, {
    method: "PATCH",
    body: JSON.stringify({ status: next }),
  });
  await refresh();
}

async function removeCat(id) {
  await api(`/api/cats/${id}`, { method: "DELETE" });
  await refresh();
}

formEl.addEventListener("submit", async (event) => {
  event.preventDefault();
  errorEl.textContent = "";
  const data = new FormData(formEl);
  const ageValue = data.get("age");
  const payload = {
    name: data.get("name"),
    breed: data.get("breed"),
    status: data.get("status"),
    notes: data.get("notes"),
    age: ageValue ? Number(ageValue) : undefined,
  };
  try {
    await api("/api/cats", { method: "POST", body: JSON.stringify(payload) });
    formEl.reset();
    await refresh();
  } catch (err) {
    errorEl.textContent = err.message;
  }
});

refresh().catch((err) => {
  errorEl.textContent = `Could not load cats: ${err.message}`;
});
