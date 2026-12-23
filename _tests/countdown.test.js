const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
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

test("countdown targets 7 PM PDT in Issaquah regardless of visitor timezone", () => {
    const page = readFileSync("index.html", "utf8");
    const datetime = page.match(/<time datetime="([^"]+)"/)[1];
    const layout = readFileSync("_layouts/default.html", "utf8");
    const script = layout.match(/<script>([\s\S]*?)<\/script>/)[1];
    const probe = `
        const { runInNewContext } = require("node:vm");
        const output = {};
        runInNewContext(process.env.COUNTDOWN_SCRIPT, {
            document: {
                getElementById: () => output,
                querySelector: () => ({ dateTime: process.env.WEDDING_DATETIME }),
            },
            setInterval: (tick) => tick(),
            countdown: (date) => date.toISOString(),
        });
        process.stdout.write(output.innerText);
    `;
    for (const tz of ["UTC", "America/New_York", "America/Los_Angeles"]) {
        const result = execFileSync(process.execPath, ["-e", probe], {
            encoding: "utf8",
            env: {
                ...process.env,
                TZ: tz,
                COUNTDOWN_SCRIPT: script,
                WEDDING_DATETIME: datetime,
            },
        });
        assert.equal(result, "2017-08-14T02:00:00.000Z", `wrong target instant under TZ=${tz}`);
    }
});
