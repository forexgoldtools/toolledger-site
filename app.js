let TOOLS = [];

const grid = document.getElementById("cardsGrid");
const searchInput = document.getElementById("searchInput");
const currencyFilter = document.getElementById("currencyFilter");

function inferCurrency(row) {
  const pricing = String(row["Paid Pricing (Note Currency)"] || "").toUpperCase();
  if (pricing.includes("GBP")) return "GBP";
  if (pricing.includes("CAD")) return "CAD";
  if (pricing.includes("AUD")) return "AUD";
  if (pricing.includes("USD")) return "USD";
  return "ALL";
}

function render() {
  const q = searchInput.value.trim().toLowerCase();
  const cur = currencyFilter.value;

  const filtered = TOOLS.filter(t => {
    const id = String(t["Record ID"] || "");
    const name = String(t["Tool Name"] || "");
    const category = String(t["Category"] || "");
    const currency = inferCurrency(t);

    const matchCur = cur === "ALL" || currency === cur;
    const matchQ =
      !q ||
      id.toLowerCase().includes(q) ||
      category.toLowerCase().includes(q) ||
      name.toLowerCase().includes(q);

    return matchCur && matchQ;
  });

  grid.innerHTML = filtered.map(t => {
    const id = t["Record ID"] || "UNVERIFIED";
    const name = t["Tool Name"] || "UNVERIFIED";
    const category = t["Category"] || "UNVERIFIED";
    const freeLimits = t["Free Plan Limits"] || "UNVERIFIED";
    const pricing = t["Paid Pricing (Note Currency)"] || "UNVERIFIED";
    const status = t["Verification status"] || "UNVERIFIED";
    const verified = t["Last verified date"] || "UNVERIFIED";

    return `
      <article class="card">
        <span class="badge">${status}</span>
        <strong>${id} — ${name}</strong>
        <div class="meta">Category: ${category}</div>
        <div class="meta">Free Limits: ${freeLimits} • Pricing: ${pricing}</div>
        <div class="meta">Last verified: ${verified}</div>
      </article>
    `;
  }).join("") || `<p class="meta">No matching records.</p>`;
}

async function loadTools() {
  try {
    const res = await fetch("./tools.json", { cache: "no-store" });
    if (!res.ok) throw new Error("HTTP " + res.status);
    const data = await res.json();
    TOOLS = Array.isArray(data) ? data : [];
  } catch (err) {
    grid.innerHTML = `<p class="meta">Unable to load tools.json (${err.message}). Verify file exists in repo root.</p>`;
    return;
  }
  render();
}

searchInput.addEventListener("input", render);
currencyFilter.addEventListener("change", render);
loadTools();
