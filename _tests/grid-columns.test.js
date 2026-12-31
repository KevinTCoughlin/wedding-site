const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");

const FILES = [
    "index.html",
    "_includes/footer.html",
    "404.html",
    "_site/index.html",
    "_site/404.html",
];

test("grid columns use valid Bootstrap 4 base classes for narrow viewports", () => {
    for (const file of FILES) {
        const html = readFileSync(file, "utf8");
        const colDivs = [...html.matchAll(/<div\s+class="([^"]*\bcol-[^"]*)"/g)];
        assert.ok(colDivs.length > 0, `expected grid columns in ${file}`);
        for (const [, classAttr] of colDivs) {
            const classes = classAttr.split(/\s+/);
            assert.ok(
                !classes.some((cls) => /^col-x[ms]-/.test(cls)),
                `${file} uses nonexistent Bootstrap 4 class in "${classAttr}"`,
            );
            assert.ok(
                classes.includes("col-12"),
                `${file} is missing base col-12 class in "${classAttr}"`,
            );
        }
    }
});
