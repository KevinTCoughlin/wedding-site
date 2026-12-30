const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");

for (const file of ["index.html", "_site/index.html"]) {
    test(`RSVP link in ${file} points to the valid form URL with rel=noopener`, () => {
        const html = readFileSync(file, "utf8");
        const match = html.match(/<a\b([^>]*)>\s*RSVP\s*<\/a\s*>/);
        assert.ok(match, `expected RSVP link in ${file}`);
        const attrs = match[1];
        const href = attrs.match(/\bhref="([^"]+)"/)?.[1];
        assert.equal(href, "https://goo.gl/forms/YDsKYoe6TqK65y8F3");
        assert.match(attrs, /\brel="[^"]*\bnoopener\b[^"]*"/);
    });
}
