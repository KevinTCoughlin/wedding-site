const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");

const FILES = ["index.html", "_site/index.html"];

test("RSVP link has no stray punctuation and includes rel=noopener", () => {
    for (const file of FILES) {
        const page = readFileSync(file, "utf8");
        const match = page.match(/<a\b[^>]*>RSVP<\/a\s*>/);
        assert.ok(match, `expected RSVP link in ${file}`);
        const href = match[0].match(/href="([^"]+)"/)?.[1];
        assert.equal(href, "https://goo.gl/forms/YDsKYoe6TqK65y8F3", file);
        assert.match(match[0], /\brel="noopener"/, file);
    }
});

test("Larkspur Landing Renton links to the Renton hotel page", () => {
    for (const file of FILES) {
        const page = readFileSync(file, "utf8");
        const section = page.match(/<h3>Larkspur Landing<\/h3>[\s\S]*?<\/div>/);
        assert.ok(section, `expected Larkspur Landing section in ${file}`);
        const href = section[0].match(/href="(https?:\/\/[^"]+)"/)?.[1];
        assert.equal(href, "https://www.larkspurhotels.com/renton/", file);
    }
});
