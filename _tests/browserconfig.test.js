const assert = require("node:assert/strict");
const { readFileSync, statSync } = require("node:fs");
const { test } = require("node:test");

test("browser tile logos reference files shipped with the site", () => {
    const config = readFileSync("browserconfig.xml", "utf8");
    const logos = [...config.matchAll(/<\w+logo\s+src="([^"]+)"/g)];
    assert.ok(logos.length > 0);
    for (const [, src] of logos) {
        assert.ok(statSync(src).isFile(), src);
    }
});
