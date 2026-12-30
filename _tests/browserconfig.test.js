const assert = require("node:assert/strict");
const { readFileSync, statSync } = require("node:fs");
const { join } = require("node:path");
const { test } = require("node:test");

for (const root of [".", "_site"]) {
    test(`browser tile logos reference files shipped with ${root}`, () => {
        const config = readFileSync(join(root, "browserconfig.xml"), "utf8");
        const logos = [...config.matchAll(/<\w+logo\s+src="([^"]+)"/g)];
        assert.ok(logos.length > 0);
        for (const [, src] of logos) {
            assert.ok(statSync(join(root, src)).isFile(), src);
        }
    });
}
