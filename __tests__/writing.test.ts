// Structural smoke tests for lib/content/writing.ts.
// Closes the BUG-001 advisory from agent-docs/writing/bugs.md: placeholder
// "#" hrefs must never come back, and long-form bodies must stay renderable.

import { describe, it } from "node:test";
import assert from "node:assert/strict";

import { ARTICLES } from "../lib/content/writing.ts";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const VALID_PLATFORMS = new Set(["LinkedIn", "X", "Blog"]);

describe("articles data", () => {
  it("is an array — empty is allowed while the section is disabled", () => {
    assert.ok(Array.isArray(ARTICLES), "ARTICLES must be an array");
  });

  it("no article uses a placeholder href", () => {
    for (const a of ARTICLES) {
      assert.ok(a.href.length > 0, `Article "${a.title}" has an empty href`);
      assert.notEqual(a.href, "#", `Article "${a.title}" still has the "#" placeholder`);
    }
  });

  it("every article is served from its own /writing/<slug> route", () => {
    for (const a of ARTICLES) {
      assert.match(a.slug, SLUG, `Article "${a.title}" has an invalid slug`);
      assert.equal(a.href, `/writing/${a.slug}`, `Article "${a.title}" href does not match its slug`);
    }
  });

  it("dates are ISO 8601 and display strings are present", () => {
    for (const a of ARTICLES) {
      assert.match(a.date, ISO_DATE, `Article "${a.title}" has a non-ISO date`);
      assert.ok(a.dateDisplay.length > 0, `Article "${a.title}" has no dateDisplay`);
    }
  });

  it("articles are sorted newest-first", () => {
    for (let i = 1; i < ARTICLES.length; i++) {
      assert.ok(
        new Date(ARTICLES[i - 1].date).getTime() >= new Date(ARTICLES[i].date).getTime(),
        `Articles not sorted newest-first at index ${i}`
      );
    }
  });

  it("every article has a valid platform, an excerpt and a non-empty body", () => {
    for (const a of ARTICLES) {
      assert.ok(VALID_PLATFORMS.has(a.platform), `Article "${a.title}" has invalid platform`);
      assert.ok(a.excerpt.length > 0, `Article "${a.title}" has no excerpt`);
      assert.ok(a.body.length > 0, `Article "${a.title}" has an empty body`);
      for (const block of a.body) {
        if (block.kind === "list") {
          assert.ok(block.items.length > 0, `Article "${a.title}" has an empty list block`);
        } else {
          assert.ok(block.text.length > 0, `Article "${a.title}" has an empty ${block.kind} block`);
        }
      }
    }
  });

  it("slugs are unique", () => {
    const slugs = ARTICLES.map((a) => a.slug);
    assert.equal(new Set(slugs).size, slugs.length, "Duplicate article slugs found");
  });
});
