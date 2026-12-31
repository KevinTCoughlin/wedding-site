const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");

const FILES = ["css/main.scss", "_site/css/main.css"];

test("headings and RSVP button use accessible contrast colors", () => {
    for (const file of FILES) {
        const css = readFileSync(file, "utf8");
        assert.match(
            css,
            /color:\s*#7d9b5f\s*!important;/i,
            `${file}: expected #7d9b5f heading color`,
        );
        assert.doesNotMatch(
            css,
            /h1[\s\S]*?color:\s*#90ab76\s*!important;/i,
            `${file}: stale low-contrast #90ab76 heading color`,
        );
        assert.match(
            css,
            /a\.btn-success\s*\{[^}]*background-color:\s*#398439;[^}]*border-color:\s*#398439;/is,
            `${file}: missing accessible a.btn-success colors`,
        );
        assert.match(
            css,
            /a\.btn-success:hover,\s*a\.btn-success:focus,\s*a\.btn-success:active\s*\{[^}]*background-color:\s*#2d692d;[^}]*border-color:\s*#2d692d;/is,
            `${file}: missing accessible a.btn-success hover/focus/active colors`,
        );
    }
});
