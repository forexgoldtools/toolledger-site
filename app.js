const TOOLS = [
  { id: "TOOL-001", name: "UNVERIFIED", category: "AI Writing", currency: "USD", freeLimits: "UNVERIFIED", status: "UNVERIFIED", verified: "2026-12-19" },
  { id: "TOOL-002", name: "UNVERIFIED", category: "AI Video / Image", currency: "GBP", freeLimits: "UNVERIFIED", status: "UNVERIFIED", verified: "2026-12-19" },
  { id: "TOOL-003", name: "UNVERIFIED", category: "AI Automation", currency: "CAD", freeLimits: "UNVERIFIED", status: "UNVERIFIED", verified: "2026-12-19" },
  { id: "TOOL-004", name: "UNVERIFIED", category: "CRM / Email SaaS", currency: "AUD", freeLimits: "UNVERIFIED", status: "UNVERIFIED", verified: "2026-12-19" },
  { id: "TOOL-005", name: "UNVERIFIED", category: "AI Coding / Docs", currency: "USD", freeLimits: "UNVERIFIED", status: "UNVERIFIED", verified: "2026-12-19" }
];

const grid = document.getElementById("cardsGrid");
const searchInput = document.getElementById("searchInput");
const currencyFilter = document.getElementById("currencyFilter");

function render() {
  const q = searchInput.value.trim().toLowerCase();
  const cur = currencyFilter.value;

  const filtered = TOOLS.filter(t => {
    const matchCur = cur === "ALL" || t.currency === cur;
    const matchQ = !q || t.id.toLowerCase().includes(q) || t.category.toLowerCase().includes(q) || t.name.toLowerCase().includes(q);
    return matchCur && matchQ;
  });

  grid.innerHTML = filtered.map(t => `
    <article class="card">
      <span class="badge">${t.status}</span>
      <strong>${t.id} — ${t.name}</strong>
      <div class="meta">Category: ${t.category}</div>
      <div class="meta">Currency: ${t.currency} • Free Limits: ${t.freeLimits}</div>
      <div class="meta">Last verified: ${t.verified}</div>
    </article>
  `).join("") || `<p class="meta">No matching records.</p>`;
}

searchInput.addEventListener("input", render);
currencyFilter.addEventListener("change", render);
render();