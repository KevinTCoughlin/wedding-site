const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { test } = require("node:test");

function getConfiguredSiteUrl() {
    const config = readFileSync("_config.yml", "utf8");
    const match = config.match(/^url:\s*"([^"]+)"/m);
    assert.ok(match, "expected url in _config.yml");
    return match[1].replace(/\/$/, "");
}

test("_site/index.html uses the configured site URL instead of localhost", () => {
    const siteUrl = getConfiguredSiteUrl();
    const html = readFileSync("_site/index.html", "utf8");
    const canonical = html.match(/<link rel="canonical" href="([^"]+)">/);
    const feed = html.match(
        /<link rel="alternate" type="application\/rss\+xml"[^>]*href="([^"]+)">/,
    );
    assert.ok(canonical, "expected canonical link in _site/index.html");
    assert.ok(feed, "expected RSS alternate link in _site/index.html");
    assert.equal(canonical[1], `${siteUrl}/`);
    assert.equal(feed[1], `${siteUrl}/feed.xml`);
    assert.doesNotMatch(html, /http:\/\/localhost:4000/);
});

test("_site/feed.xml uses the configured site URL instead of localhost", () => {
    const siteUrl = getConfiguredSiteUrl();
    const xml = readFileSync("_site/feed.xml", "utf8");
    const link = xml.match(/<link>([^<]+)<\/link>/);
    const atomLink = xml.match(/<atom:link href="([^"]+)"/);
    assert.ok(link, "expected <link> in _site/feed.xml");
    assert.ok(atomLink, "expected <atom:link> in _site/feed.xml");
    assert.equal(link[1], `${siteUrl}/`);
    assert.equal(atomLink[1], `${siteUrl}/feed.xml`);
    assert.doesNotMatch(xml, /http:\/\/localhost:4000/);
});
