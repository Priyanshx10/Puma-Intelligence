import test from "node:test";
import assert from "node:assert/strict";
import { catalogProducts, searchCatalog } from "../lib/catalog.ts";

test("catalogue contains twelve synthetic products", () => {
  assert.equal(catalogProducts.length, 12);
});

test("category filtering is case-insensitive", () => {
  const results = searchCatalog({ category: "running" });
  assert.equal(results.length, 4);
  assert.ok(results.every((product) => product.category === "Running"));
});

test("maximum price includes products exactly at the boundary", () => {
  const results = searchCatalog({ maxPrice: 5299 });
  assert.ok(results.some((product) => product.name === "Court Classic 82"));
  assert.ok(results.every((product) => product.price <= 5299));
});

test("size filtering matches exact sizes without case sensitivity", () => {
  const results = searchCatalog({ size: "xl" });
  assert.ok(results.length > 0);
  assert.ok(results.every((product) => product.sizes.includes("XL")));
});

test("query search includes product color and tags", () => {
  const black = searchCatalog({ query: "black" });
  assert.ok(black.length > 0);
  assert.ok(black.some((product) => product.name === "Track Lab Jacket"));
});

test("price sorting is ascending and descending", () => {
  const ascending = searchCatalog({ sort: "price-asc" });
  const descending = searchCatalog({ sort: "price-desc" });
  assert.ok(ascending[0].price <= ascending.at(-1).price);
  assert.ok(descending[0].price >= descending.at(-1).price);
});

test("combined filters are applied together", () => {
  const results = searchCatalog({ category: "Running", maxPrice: 9000, size: "9", sort: "price-asc" });
  assert.ok(results.length > 0);
  assert.ok(results.every((product) =>
    product.category === "Running" && product.price <= 9000 && product.sizes.includes("9")
  ));
});
