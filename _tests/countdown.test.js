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

test("countdown targets 7 PM PDT (2017-08-14T02:00:00.000Z) regardless of visitor timezone", () => {
    const expectedUtc = "2017-08-14T02:00:00.000Z";
    const probe = [
        'const { readFileSync } = require("node:fs");',
        'const { runInNewContext } = require("node:vm");',
        'const datetime = readFileSync("index.html", "utf8").match(/<time datetime="([^"]+)"/)[1];',
        'const script = readFileSync("_layouts/default.html", "utf8").match(/<script>([\\s\\S]*?)<\\/script>/)[1];',
        "const output = {};",
        "runInNewContext(script, {",
        "    document: {",
        "        getElementById: () => output,",
        "        querySelector: () => ({ dateTime: datetime }),",
        "    },",
        "    setInterval: (tick) => tick(),",
        "    countdown: (date) => date.toISOString(),",
        "});",
        "process.stdout.write(output.innerText);",
    ].join("\n");

    for (const tz of ["UTC", "America/New_York", "America/Los_Angeles"]) {
        const rendered = execFileSync(process.execPath, ["-e", probe], {
            env: { ...process.env, TZ: tz },
            encoding: "utf8",
        });
        assert.equal(rendered, expectedUtc, `wrong countdown target in TZ=${tz}`);
    }
});

test("the visible wedding time matches the countdown target", () => {
    const page = readFileSync("index.html", "utf8");
    const [, datetime, label] = page.match(/<time datetime="([^"]+)"[^>]*>([^<]+)<\/time\s*>/);
    const target = new Date(datetime).toLocaleTimeString("en-US", {
        timeZone: "America/Los_Angeles",
        hour: "numeric",
        minute: "2-digit",
        timeZoneName: "short",
    });
    assert.ok(label.includes(target), `expected "${label}" to include "${target}"`);
});
