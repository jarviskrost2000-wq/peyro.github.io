import { loadProducts, loadCategories, productUrl, getProductIcon, formatDate } from "./products.js";

const $ = (selector) => document.querySelector(selector);
const homeView = $("#main");
const detailView = $("#detail-view");
const grid = $("#product-grid");
const template = $("#product-card-template");
const searchInput = $("#search-input");
const categoryFilter = $("#category-filter");
const platformFilter = $("#platform-filter");
const sortFilter = $("#sort-filter");
const statusBox = $("#catalogue-status");
const emptyState = $("#empty-state");
let products = [];
let categories = [];

$("#year").textContent = new Date().getFullYear();

function safeText(value) {
  return String(value ?? "");
}

function populateFilters() {
  const categoryNames = categories.length ? categories : [...new Set(products.map(p => p.category).filter(Boolean))];
  categoryNames.forEach(category => {
    const option = document.createElement("option");
    option.value = category;
    option.textContent = category;
    categoryFilter.append(option);
  });

  const platforms = [...new Set(products.flatMap(p => Array.isArray(p.platforms) ? p.platforms : []))].sort();
  platforms.forEach(platform => {
    const option = document.createElement("option");
    option.value = platform;
    option.textContent = platform;
    platformFilter.append(option);
  });
}

function renderProducts() {
  const query = searchInput.value.trim().toLowerCase();
  const category = categoryFilter.value;
  const platform = platformFilter.value;
  const sort = sortFilter.value;

  let filtered = products.filter(product => {
    const searchable = [product.name, product.description, product.category, ...(product.platforms || []), ...(product.tags || [])].join(" ").toLowerCase();
    return (!query || searchable.includes(query))
      && (category === "all" || product.category === category)
      && (platform === "all" || (product.platforms || []).includes(platform));
  });

  if (sort === "name") filtered.sort((a,b) => a.name.localeCompare(b.name));
  else if (sort === "updated") filtered.sort((a,b) => safeText(b.updatedAt).localeCompare(safeText(a.updatedAt)));
  else filtered.sort((a,b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || a.name.localeCompare(b.name));

  grid.replaceChildren();
  filtered.forEach(product => {
    const card = template.content.firstElementChild.cloneNode(true);
    const icon = card.querySelector(".app-icon");
    icon.replaceChildren(getProductIcon(product));
    card.querySelector(".category-pill").textContent = product.category || "Software";
    card.querySelector("h3").textContent = product.name;
    card.querySelector(".card-description").textContent = product.description || "";
    card.querySelector(".platform-label").textContent = (product.platforms || []).join(" · ") || "Platform not specified";
    card.querySelector(".version-label").textContent = product.version ? `v${product.version}` : "";
    const link = card.querySelector(".card-link");
    link.href = productUrl(product.id);
    link.addEventListener("click", event => {
      event.preventDefault();
      navigateToProduct(product.id);
    });
    card.addEventListener("click", event => {
      if (!event.target.closest("a")) navigateToProduct(product.id);
    });
    card.tabIndex = 0;
    card.setAttribute("role", "link");
    card.setAttribute("aria-label", `View ${product.name}`);
    card.addEventListener("keydown", event => {
      if (event.key === "Enter") navigateToProduct(product.id);
    });
    grid.append(card);
  });

  $("#result-count").textContent = `${filtered.length} ${filtered.length === 1 ? "application" : "applications"}`;
  emptyState.hidden = filtered.length !== 0;
}

function navigateToProduct(id, updateHistory = true) {
  const product = products.find(item => item.id === id);
  if (!product) {
    showCatalogue();
    statusBox.textContent = "That application could not be found. Check its ID in data/products.json.";
    return;
  }
  if (updateHistory) history.pushState({ app: id }, "", productUrl(id));
  renderDetail(product);
  window.scrollTo({ top: 0, behavior: "instant" });
}

function showCatalogue() {
  homeView.hidden = false;
  detailView.hidden = true;
  document.title = "Northstar Software — Useful software, thoughtfully built";
}

function renderDetail(product) {
  homeView.hidden = true;
  detailView.hidden = false;
  detailView.replaceChildren();

  const back = document.createElement("a");
  back.className = "back-link";
  back.href = "./";
  back.textContent = "← Back to all software";
  back.addEventListener("click", event => { event.preventDefault(); history.pushState({}, "", "./"); showCatalogue(); });
  detailView.append(back);

  const header = document.createElement("div");
  header.className = "detail-header";
  const icon = document.createElement("div");
  icon.className = "detail-icon";
  icon.append(getProductIcon(product));
  const title = document.createElement("div");
  title.className = "detail-title";
  const h1 = document.createElement("h1");
  h1.textContent = product.name;
  const subtitle = document.createElement("p");
  subtitle.textContent = `${product.category || "Software"} · ${(product.platforms || []).join(" · ")}`;
  title.append(h1, subtitle);
  header.append(icon, title);
  detailView.append(header);

  const description = document.createElement("p");
  description.className = "hero-description";
  description.style.marginTop = "0";
  description.textContent = product.longDescription || product.description || "";
  detailView.append(description);

  const actions = document.createElement("div");
  actions.className = "detail-actions";
  if (product.releaseUrl) {
    const release = document.createElement("a");
    release.className = "primary-button";
    release.href = product.releaseUrl;
    release.target = "_blank";
    release.rel = "noopener noreferrer";
    release.textContent = "Download / view releases ↗";
    actions.append(release);
  }
  if (product.websiteUrl) {
    const website = document.createElement("a");
    website.className = "secondary-button";
    website.href = product.websiteUrl;
    website.target = "_blank";
    website.rel = "noopener noreferrer";
    website.textContent = "Project website ↗";
    actions.append(website);
  }
  detailView.append(actions);

  const columns = document.createElement("div");
  columns.className = "detail-columns";
  const left = document.createElement("div");
  const about = makePanel("About this application");
  const aboutText = document.createElement("p");
  aboutText.textContent = product.longDescription || product.description || "More information will be added soon.";
  about.append(aboutText);
  left.append(about);

  const features = makePanel("Highlights");
  if (Array.isArray(product.features) && product.features.length) {
    const list = document.createElement("ul");
    product.features.forEach(feature => { const li = document.createElement("li"); li.textContent = feature; list.append(li); });
    features.append(list);
  } else {
    const p = document.createElement("p"); p.textContent = "Feature information will be added soon."; features.append(p);
  }
  left.append(features);

  const right = document.createElement("div");
  const facts = makePanel("Application information");
  const factsGrid = document.createElement("div");
  factsGrid.className = "detail-facts";
  [["Latest version", product.version ? `v${product.version}` : "Not specified"],
   ["Platform", (product.platforms || []).join(", ") || "Not specified"],
   ["Category", product.category || "Not specified"],
   ["Last updated", formatDate(product.updatedAt)]].forEach(([label,value]) => {
    const item = document.createElement("div");
    const span = document.createElement("span"); span.textContent = label;
    const strong = document.createElement("strong"); strong.textContent = value;
    item.append(span,strong); factsGrid.append(item);
  });
  facts.append(factsGrid);
  right.append(facts);

  const updatePanel = makePanel("Update information");
  const updateText = document.createElement("p");
  updateText.textContent = product.versionUrl
    ? "Check the published version manifest for the latest release information."
    : "An update manifest has not been configured for this application yet.";
  updatePanel.append(updateText);
  if (product.versionUrl) {
    const checkButton = document.createElement("button");
    checkButton.className = "secondary-button";
    checkButton.style.marginTop = "14px";
    checkButton.textContent = "Check for updates";
    const result = document.createElement("div");
    result.className = "update-status";
    result.hidden = true;
    checkButton.addEventListener("click", async () => {
      checkButton.disabled = true;
      checkButton.textContent = "Checking…";
      result.hidden = false;
      result.className = "update-status";
      result.textContent = "Contacting the version manifest…";
      try {
        const url = new URL(product.versionUrl, document.baseURI);
        url.searchParams.set("_", Date.now().toString());
        const response = await fetch(url, { cache: "no-store" });
        if (!response.ok) throw new Error(`Manifest request failed (${response.status})`);
        const manifest = await response.json();
        result.textContent = `Latest published version: ${manifest.version || "Unknown"}${manifest.releaseDate ? ` · Released ${formatDate(manifest.releaseDate)}` : ""}${manifest.releaseNotes?.length ? " · " + manifest.releaseNotes.join(" ") : ""}`;
        if (manifest.downloadUrl) {
          const download = document.createElement("a");
          download.href = manifest.downloadUrl;
          download.target = "_blank";
          download.rel = "noopener noreferrer";
          download.textContent = " Open latest download ↗";
          download.style.color = "inherit";
          result.append(download);
        }
      } catch (error) {
        result.className = "update-status error";
        result.textContent = `Could not check updates: ${error.message}. Confirm the versionUrl and that the manifest is published.`;
      } finally {
        checkButton.disabled = false;
        checkButton.textContent = "Check for updates";
      }
    });
    updatePanel.append(checkButton, result);
  }
  right.append(updatePanel);

  const historyPanel = makePanel("Release history");
  const historyItems = Array.isArray(product.releases) ? product.releases : [];
  if (historyItems.length) {
    historyItems.forEach(release => {
      const item = document.createElement("div"); item.className = "release-item";
      const strong = document.createElement("strong"); strong.textContent = `Version ${release.version}`;
      const small = document.createElement("small"); small.textContent = formatDate(release.date);
      const p = document.createElement("p"); p.textContent = (release.notes || []).join(" ");
      item.append(strong,small,p); historyPanel.append(item);
    });
  } else {
    const p = document.createElement("p"); p.textContent = "Release history will appear here when added to products.json."; historyPanel.append(p);
  }
  right.append(historyPanel);
  columns.append(left,right);
  detailView.append(columns);
  document.title = `${product.name} — Northstar Software`;
}

function makePanel(heading) {
  const panel = document.createElement("section");
  panel.className = "detail-panel";
  const h2 = document.createElement("h2"); h2.textContent = heading;
  panel.append(h2);
  return panel;
}

function routeFromUrl() {
  const id = new URLSearchParams(location.search).get("app");
  if (id && products.length) navigateToProduct(id, false);
  else showCatalogue();
}

[searchInput, categoryFilter, platformFilter, sortFilter].forEach(control => {
  control.addEventListener(control === searchInput ? "input" : "change", renderProducts);
});
$("#clear-filters").addEventListener("click", () => {
  searchInput.value = "";
  categoryFilter.value = "all";
  platformFilter.value = "all";
  sortFilter.value = "featured";
  renderProducts();
});
window.addEventListener("popstate", routeFromUrl);
document.addEventListener("keydown", event => {
  if (event.key === "/" && !["INPUT","TEXTAREA","SELECT"].includes(document.activeElement.tagName)) {
    event.preventDefault(); searchInput.focus();
  }
});

async function init() {
  try {
    [products, categories] = await Promise.all([loadProducts(), loadCategories()]);
    populateFilters();
    statusBox.textContent = "";
    renderProducts();
    routeFromUrl();
  } catch (error) {
    statusBox.textContent = `The catalogue could not be loaded: ${error.message}. Check that the JSON files are published and valid.`;
    $("#result-count").textContent = "Catalogue unavailable";
  }
}
init();
