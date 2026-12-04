import { describe, expect, it } from "vitest";
import {
  buildHead,
  buildJsonLd,
  buildLlmsFullTxt,
  buildLlmsTxt,
  buildNoscript,
  buildRobots,
  buildSitemap,
  SEO_ROUTES,
} from "../server/seo";
import { config } from "../shared/publicProfile";
import { CASE_STUDIES } from "../shared/caseStudies";

const SITE = config.site.url;

type Node = Record<string, unknown>;
const graph = (route: (typeof SEO_ROUTES)[number]) =>
  buildJsonLd(route)["@graph"] as Node[];
const findType = (route: (typeof SEO_ROUTES)[number], type: string) =>
  graph(route).find((node) => node["@type"] === type);

describe("SEO output", () => {
  it("gives each route its own absolute canonical and og:url", () => {
    expect(buildHead("/")).toContain(
      `<link rel="canonical" href="${SITE}/" />`,
    );
    expect(buildHead("/myworks")).toContain(
      `<link rel="canonical" href="${SITE}/myworks" />`,
    );
    expect(buildHead("/myworks")).toContain(
      `<meta property="og:url" content="${SITE}/myworks" />`,
    );
    expect(buildHead("/")).toContain(
      `content="${SITE}/og-image.png"`,
    );
  });

  it("embeds JSON-LD that parses back to the same graph", () => {
    const script = buildHead("/").match(
      /<script type="application\/ld\+json">(.*)<\/script>/,
    );
    expect(script).not.toBeNull();
    expect(JSON.parse(script![1])).toEqual(buildJsonLd("/"));
  });

  it("describes the person with location, socials and similar roles", () => {
    const person = findType("/", "Person")!;
    expect(person.sameAs).toEqual([config.contact.github, config.contact.linkedin]);
    expect(person.givenName).toBe("Varun");
    expect(person.familyName).toBe("Tolani");
    expect(person.address).toMatchObject({ addressCountry: "IN" });
    const roles = (person.hasOccupation as Node[]).map((role) => role.name);
    expect(roles).toContain("Computer Vision Engineer");
    expect(roles).toContain("ML Engineer");
  });

  it("lists every project on /myworks", () => {
    const page = findType("/myworks", "CollectionPage")!;
    const list = page.mainEntity as Node;
    expect(list.itemListElement).toHaveLength(config.projects.length);
    for (const project of config.projects) {
      expect(JSON.stringify(list)).toContain(JSON.stringify(project.title).slice(1, -1));
    }
    expect(findType("/", "ProfilePage")).toBeDefined();
  });

  it("builds a sitemap with every route and robots pointing to it", () => {
    const sitemap = buildSitemap("2026-09-24");
    expect(sitemap.match(/<loc>/g)).toHaveLength(2 + CASE_STUDIES.length);
    expect(sitemap).toContain(`<loc>${SITE}/myworks</loc>`);
    for (const study of CASE_STUDIES) {
      expect(sitemap).toContain(`<loc>${SITE}/work/${study.slug}</loc>`);
    }
    expect(buildRobots()).toContain(
      `Sitemap: ${SITE}/sitemap.xml`,
    );
    expect(buildRobots()).toContain("Disallow: /api/");
  });

  it("gives each case study its own head, article JSON-LD and absolute project link", () => {
    for (const study of CASE_STUDIES) {
      const route = `/work/${study.slug}`;
      expect(buildHead(route)).toContain(`<link rel="canonical" href="${SITE}${route}" />`);
      expect(buildHead(route)).toContain('<meta property="og:type" content="article" />');
      expect(findType(route, "TechArticle")).toMatchObject({ headline: study.title });
      expect(buildNoscript(route)).toContain(study.title.replace(/&/g, "&amp;"));
      const project = config.projects.find((p) => p.id === study.projectId)!;
      expect(project.link).toBe(route);
      expect(buildLlmsTxt()).toContain(`${SITE}${route}`);
    }
  });

  it("writes llms.txt in the llmstxt.org shape", () => {
    const llms = buildLlmsTxt();
    expect(llms.startsWith("# Varun Tolani\n\n> ")).toBe(true);
    expect(llms).toContain("## Production systems");
    expect(llms).toContain(config.identity.summary);
    expect(buildLlmsFullTxt()).toContain("## Experience");
  });

  it("keeps the phone number and template-owner details out of public output", () => {
    const person = findType("/", "Person")!;
    expect(person.telephone).toBeUndefined();
    const output = [
      ...SEO_ROUTES.flatMap((route) => [buildHead(route), buildNoscript(route)]),
      buildLlmsFullTxt(),
    ].join("\n");
    for (const leaked of ["tel:", "wa.me", "Anuj", "Brilliant Brains", "Shopify", "India, India"]) {
      expect(output).not.toContain(leaked);
    }
  });

  it("keeps private facts out of every generated file", () => {
    const output = [
      ...SEO_ROUTES.flatMap((route) => [buildHead(route), buildNoscript(route)]),
      buildLlmsFullTxt(),
    ].join("\n");
    for (const secret of ["7559318974", "Griffyn client"]) {
      expect(output).not.toContain(secret);
    }
  });
});
