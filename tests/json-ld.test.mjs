// Unit tests for the structured data written into each page.
import { test } from "node:test";
import assert from "node:assert/strict";
import { jsonLd, caseStudySchema } from "../src/lib/json-ld.ts";

test("jsonLd escapes < so the data cannot close its script tag", () => {
  const html = jsonLd({ name: "</script><script>alert(1)</script>" }).__html;
  assert.equal(html.includes("<"), false);
  assert.ok(html.includes("\\u003c/script>"));
  assert.deepEqual(JSON.parse(html), { name: "</script><script>alert(1)</script>" });
});

const project = {
  slug: "lesgo",
  title: "LeSgo",
  category: "Mobile app and backend",
  summary: "The customer app and backend for a transport platform.",
  year: "2026",
  stack: ["Flutter", "Laravel"],
  client: "LESGO Courier Services",
  url: "https://play.google.com/store/apps/details?id=com.lesgo_customer",
};

test("a case study is a CreativeWork made by the studio, with a breadcrumb trail", () => {
  const data = caseStudySchema(project, "https://izipcore.com", "IzipCore");
  const [work, crumbs] = data["@graph"];

  assert.equal(data["@context"], "https://schema.org");
  assert.equal(work["@type"], "CreativeWork");
  assert.equal(work["@id"], "https://izipcore.com/work/lesgo#work");
  assert.equal(work.url, "https://izipcore.com/work/lesgo");
  assert.equal(work.name, "LeSgo");
  assert.equal(work.description, project.summary);
  assert.equal(work.genre, "Mobile app and backend");
  assert.equal(work.dateCreated, "2026");
  assert.deepEqual(work.keywords, ["Flutter", "Laravel"]);
  // Named in full: search engines don't follow the @id to the home page's node.
  assert.deepEqual(work.creator, {
    "@type": "Organization",
    "@id": "https://izipcore.com/#org",
    name: "IzipCore",
    url: "https://izipcore.com/",
  });
  assert.deepEqual(work.isPartOf, { "@id": "https://izipcore.com/#website" });

  assert.equal(crumbs["@type"], "BreadcrumbList");
  assert.deepEqual(
    crumbs.itemListElement.map((i) => [i.position, i.name, i.item]),
    [
      [1, "Home", "https://izipcore.com/"],
      [2, "LeSgo", "https://izipcore.com/work/lesgo"],
    ],
  );
});

test("a trailing slash on the site address does not double up", () => {
  const [work, crumbs] = caseStudySchema(project, "https://izipcore.com/", "IzipCore")["@graph"];
  assert.equal(work.url, "https://izipcore.com/work/lesgo");
  assert.equal(crumbs.itemListElement[0].item, "https://izipcore.com/");
});
