"use strict";
// v2.16.0: a lookup waits only for the lookups it really needs, so one slow service does not hold up the rest.
const test = require("node:test");
const assert = require("node:assert/strict");
const { loadScripts, plain, fakeFetch } = require("./load");

const json = (obj) => ({ body: JSON.stringify(obj) });
const settings = plain(loadScripts(["config.js"]).get("DEFAULT_SETTINGS"));

// The app with made-up replies, where every OpenStreetMap (Overpass) answer takes `slowMs`.
function appWithSlowMaps(routes, slowMs) {
  const reply = fakeFetch({ overpass: json({ elements: [] }), ...routes });
  const fetch = async (url, options) => {
    if (String(url).includes("overpass")) await new Promise((resolve) => setTimeout(resolve, slowMs));
    return reply(url, options);
  };
  return loadScripts(["config.js", "scoring.js", "sources.js"], { fetch, settings });
}

// Runs a full lookup of a Texas spot and returns what happened, in order, like "County:running", "County:ok".
async function lookupEvents(routes) {
  const app = appWithSlowMaps(routes, 60);
  const events = [];
  await app.get("lookupAll")({ lat: 30.275, lon: -98.4, acres: 10 }, (label, state) => events.push(`${label}:${state}`));
  return events;
}
const finished = (events, label) => events.findIndex((e) => e === `${label}:ok` || e === `${label}:failed`);
const COUNTY = { "geo.fcc.gov": json({ Block: { FIPS: "480319501001000" }, County: { name: "Blanco County" }, State: { code: "TX" } }) };

test("tax rate, more conditions and Texas details start once the county is known, not after slow map servers", async () => {
  const events = await lookupEvents(COUNTY);
  for (const label of ["Tax rate", "More conditions", "Texas"]) {
    const start = events.indexOf(`${label}:running`);
    assert.ok(start > finished(events, "County"), `${label} needs the county first`);
    assert.ok(start < finished(events, "Nearby"), `${label} should not wait for nearby places`);
  }
});

test("drive times still wait for the nearby places, and a failed county does not stop the rest", async () => {
  const events = await lookupEvents({});
  assert.ok(events.includes("County:failed"));
  assert.ok(events.indexOf("Routes:running") > finished(events, "Nearby"));
  for (const label of ["Tax rate", "More conditions", "Texas", "Routes"]) assert.notEqual(finished(events, label), -1, label);
});

test("roads: when OpenStreetMap is slow, the Census roads are asked as well and the first answer is used", async () => {
  const tiger = { features: [{ attributes: { NAME: "E Main St", MTFCC: "S1200" }, geometry: { paths: [[[-98.401, 30.2751], [-98.399, 30.2751]]] } }] };
  const app = appWithSlowMaps({ "tigerweb.geo.census.gov": json(tiger) }, 300);
  const roads = plain(await app.get("lookupRoads")(30.275, -98.4, 10));   // 10 ms of patience instead of 25 s
  assert.equal(roads.source, "tiger");
  assert.equal(roads.nearest.name, "E Main St");
});
