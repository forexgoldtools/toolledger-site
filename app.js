
(() => {
  "use strict";

  const grid = document.getElementById("cardsGrid");
  const searchInput = document.getElementById("searchInput");
  const currencyFilter = document.getElementById("currencyFilter");
  const resultCount = document.getElementById("resultCount");
  const yearNode = document.getElementById("currentYear");

  let tools = [];

  // Normalize and safely read text
  function text(value) {
    const normalized = String(value ?? "").trim();

    return normalized &&
      normalized.toUpperCase() !== "UNVERIFIED"
      ? normalized
      : "";
  }

  // Detect billing currency
  function inferCurrency(row) {
    const pricing = text(
      row["Paid Pricing (Note Currency)"]
    ).toUpperCase();

    if (/\bINR\b|₹/.test(pricing)) return "INR";
    if (/\bGBP\b|£/.test(pricing)) return "GBP";
    if (/\bCAD\b|C\$/.test(pricing)) return "CAD";
    if (/\bAUD\b|A\$/.test(pricing)) return "AUD";
    if (/\bUSD\b|US\$/.test(pricing)) return "USD";

    return "ALL";
  }

  // Only publish verified records with valid details
  function isPublishable(row) {
    if (!row || typeof row !== "object") return false;

    const status = text(row["Verification status"]).toUpperCase();
    const name = text(row["Tool Name"]);
    const officialUrl = safeHttpsUrl(text(row["Official URL"]));

    return (
      status === "VERIFIED" &&
      Boolean(name) &&
      Boolean(officialUrl)
    );
  }

  // Allow HTTPS links only
  function safeHttpsUrl(value) {
    try {
      const url = new URL(value);

      return url.protocol === "https:"
        ? url.href
        : "";
    } catch {
      return "";
    }
  }

  // Add card detail safely
  function addDetail(card, label, value) {
    if (!value) return;

    const wrapper = document.createElement("div");
    wrapper.className = "card-detail";

    const labelNode = document.createElement("span");
    labelNode.className = "detail-label";
    labelNode.textContent = label;

    const valueNode = document.createElement("span");
    valueNode.className = "detail-value";
    valueNode.textContent = value;

    wrapper.append(labelNode, valueNode);
    card.append(wrapper);
  }

  // Create one tool card
  function createCard(row) {
    const card = document.createElement("article");
    card.className = "card";

    const top = document.createElement("div");
    top.className = "card-top";

    const category = document.createElement("span");
    category.className = "category-pill";
    category.textContent =
      text(row["Category"]) || "Software";

    const verified = document.createElement("span");
    verified.className = "verified-pill";
    verified.textContent = "✓ Verified";

    top.append(category, verified);

    const title = document.createElement("h3");
    title.textContent = text(row["Tool Name"]);

    const id = document.createElement("span");
    id.className = "record-id";
    id.textContent = text(row["Record ID"]);

    card.append(top, title, id);

    addDetail(
      card,
      "Free plan limits",
      text(row["Free Plan Limits"])
    );

    addDetail(
      card,
      "Paid pricing",
      text(row["Paid Pricing (Note Currency)"])
    );

    const bottom = document.createElement("div");
    bottom.className = "card-bottom";

    const date = document.createElement("span");
    date.className = "verified-date";

    const verifiedDate = text(row["Last verified date"]);

    date.textContent = verifiedDate
      ? `Checked: ${verifiedDate}`
      : "Verification date not supplied";

    bottom.append(date);

    const officialUrl = safeHttpsUrl(
      text(row["Official URL"])
    );

    if (officialUrl) {
      const link = document.createElement("a");

      link.className = "official-link";
      link.href = officialUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = "Official website ↗";

      bottom.append(link);
    }

    card.append(bottom);

    return card;
  }

  // Render filtered listings
  function render() {
    if (!grid || !searchInput || !currencyFilter || !resultCount) {
      return;
    }

    const query = searchInput.value.trim().toLowerCase();
    const currency = currencyFilter.value;

    const visible = tools.filter((row) => {
      if (!isPublishable(row)) return false;

      const id = text(row["Record ID"]).toLowerCase();
      const name = text(row["Tool Name"]).toLowerCase();
      const category = text(row["Category"]).toLowerCase();
      const targetUsers = text(row["Target Users"]).toLowerCase();

      const matchesQuery =
        !query ||
        [id, name, category, targetUsers].some(
          (field) => field.includes(query)
        );

      const rowCurrency = inferCurrency(row);

      const matchesCurrency =
        currency === "ALL" ||
        rowCurrency === currency;

      return matchesQuery && matchesCurrency;
    });

    grid.replaceChildren();

    if (visible.length > 0) {
      const fragment = document.createDocumentFragment();

      visible.forEach((row) => {
        fragment.append(createCard(row));
      });

      grid.append(fragment);
    } else {
      const notice = document.createElement("div");
      notice.className = "notice";

      const heading = document.createElement("strong");
      const message = document.createElement("span");

      if (query || currency !== "ALL") {
        heading.textContent = "No matching verified tools";
        message.textContent =
          "Try another search term or choose a different currency.";
      } else {
        heading.textContent = "Verified listings are coming soon";
        message.textContent =
          "We are checking official websites, plan limits and pricing before publishing tools. Unverified records are intentionally kept out of the public directory.";
      }

      notice.append(heading, message);
      grid.append(notice);
    }

    resultCount.textContent =
      `${visible.length} verified ${
        visible.length === 1 ? "listing" : "listings"
      }`;

    grid.setAttribute("aria-busy", "false");
  }

  // Load directory data
  async function loadTools() {
    if (!grid || !resultCount) return;

    try {
      grid.setAttribute("aria-busy", "true");
      resultCount.textContent = "Loading listings…";

      const response = await fetch("./tools.json", {
        cache: "no-store"
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const data = await response.json();

      if (!Array.isArray(data)) {
        throw new Error("Invalid tools.json format");
      }

      tools = data.filter(
        (row) => row && typeof row === "object"
      );

      render();

    } catch (error) {
      console.error("ToolLedger loading error:", error);

      grid.replaceChildren();

      const notice = document.createElement("p");
      notice.className = "notice";

      notice.textContent =
        `Unable to load directory data: ${error.message}. Please check tools.json.`;

      grid.append(notice);

      resultCount.textContent = "Directory unavailable";
      grid.setAttribute("aria-busy", "false");
    }
  }

  // Event listeners
  if (searchInput) {
    searchInput.addEventListener("input", render);
  }

  if (currencyFilter) {
    currencyFilter.addEventListener("change", render);
  }

  // Current year
  if (yearNode) {
    yearNode.textContent = String(
      new Date().getFullYear()
    );
  }

  // Start directory
  loadTools();

})();
