const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");

test("venue and hotel links dial the displayed US numbers with country code +1", () => {
    const page = readFileSync("index.html", "utf8");
    const links = [...page.matchAll(/href="tel:([^"]+)"[^>]*>([^<]+)<\/a>/g)];
    assert.ok(links.length > 0);
    for (const [, target, label] of links) {
        const digits = label.replace(/\D/g, "");
        const expected = digits.length === 10 ? "+1" + digits : "+" + digits;
        assert.equal(target.replace(/-/g, ""), expected);
    }
});
