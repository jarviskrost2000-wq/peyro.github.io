// Data access and small reusable helpers for the software catalogue.
const DATA_ROOT = new URL("../../data/", import.meta.url);

export async function loadProducts() {
  const response = await fetch(new URL("products.json", DATA_ROOT), { cache: "no-store" });
  if (!response.ok) throw new Error(`Could not load products.json (${response.status})`);
  const data = await response.json();
  if (!Array.isArray(data.products)) throw new Error("products.json must contain a products array");
  return data.products;
}

export async function loadCategories() {
  const response = await fetch(new URL("categories.json", DATA_ROOT), { cache: "no-store" });
  if (!response.ok) throw new Error(`Could not load categories.json (${response.status})`);
  return response.json();
}

export function productUrl(id) {
  return `?app=${encodeURIComponent(id)}`;
}

export function getProductIcon(product, imageElement = null) {
  if (product.icon) {
    const image = document.createElement("img");
    image.src = product.icon;
    image.alt = "";
    image.loading = "lazy";
    image.onerror = () => { image.replaceWith(document.createTextNode(product.symbol || "✳")); };
    return image;
  }
  return document.createTextNode(product.symbol || "✳");
}

export function formatDate(dateString) {
  if (!dateString) return "Not specified";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return dateString;
  return new Intl.DateTimeFormat(undefined, { year: "numeric", month: "short", day: "numeric" }).format(date);
}
