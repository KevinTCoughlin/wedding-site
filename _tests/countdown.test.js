const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");
const { runInNewContext } = require("node:vm");

test("countdown targets the wedding time listed on the homepage", () => {
    const page = readFileSync("index.html", "utf8");
    const datetime = page.match(/<time datetime="([^"]+)"/)[1];
    const layout = readFileSync("_layouts/default.html", "utf8");
    const script = layout.match(/<script>([\s\S]*?)<\/script>/)[1];
    const output = {};
    runInNewContext(script, {
        document: {
            getElementById: () => output,
            querySelector: (selector) => {
                assert.equal(selector, "time[datetime]");
                return { dateTime: datetime };
            },
        },
        setInterval: (tick) => tick(),
        countdown: (date) => date.toISOString(),
    });
    // 7 PM in Issaquah, Washington (PDT), regardless of the visitor's time zone.
    assert.equal(output.innerText, "2017-08-14T02:00:00.000Z");
    assert.equal(output.innerText, new Date(datetime).toISOString());
});

test("countdown ignores interval ticks before async countdown.js loads", () => {
    const page = readFileSync("index.html", "utf8");
    const datetime = page.match(/<time datetime="([^"]+)"/)[1];
    const layout = readFileSync("_layouts/default.html", "utf8");
    const script = layout.match(/<script>([\s\S]*?)<\/script>/)[1];
    const output = {};
    assert.doesNotThrow(() => {
        runInNewContext(script, {
            document: {
                getElementById: () => output,
                querySelector: (selector) => {
                    assert.equal(selector, "time[datetime]");
                    return { dateTime: datetime };
                },
            },
            setInterval: (tick) => tick(),
        });
    });
    assert.equal(output.innerText, undefined);
});
