"use strict";
// v2.15.0: every lookup that has a backup source uses it when the main one fails, and the report says so.
const test = require("node:test");
const assert = require("node:assert/strict");
const { loadScripts, plain, fakeFetch } = require("./load");

const json = (obj) => ({ body: JSON.stringify(obj) });
const features = (...list) => json({ features: list.map((attributes) => ({ attributes })) });
const defaults = () => plain(loadScripts(["config.js"]).get("DEFAULT_SETTINGS"));
const appWith = (routes) => {
  const fetch = fakeFetch(routes);
  return { app: loadScripts(["config.js", "scoring.js", "sources.js"], { fetch, settings: defaults() }), fetch };
};
const later = (ms, value) => new Promise((resolve) => setTimeout(() => resolve(value), ms));

/* ---- choosing between the two ---- */

test("withBackup: the main answer is used when it works, and the backup is not asked", async () => {
  const withBackup = appWith({}).app.get("withBackup");
  let asked = 0;
  assert.deepEqual(plain(await withBackup(async () => "main", async () => { asked += 1; return "backup"; })), { value: "main", usedBackup: false });
  assert.equal(asked, 0);
  // null is an answer ("nothing here"), not a failure.
  assert.deepEqual(plain(await withBackup(async () => null, async () => "backup")), { value: null, usedBackup: false });
});

test("withBackup: a failed main uses the backup; if both fail the message has both reasons", async () => {
  const withBackup = appWith({}).app.get("withBackup");
  const fail = (message) => async () => { throw new Error(message); };
  assert.deepEqual(plain(await withBackup(fail("HTTP 503"), async () => "backup")), { value: "backup", usedBackup: true });
  await assert.rejects(() => withBackup(fail("HTTP 503"), fail("Timed out")), /HTTP 503 \(backup: Timed out\)/);
});

test("withBackup: a slow main gets company, and whichever answers first wins", async () => {
  const withBackup = appWith({}).app.get("withBackup");
  assert.equal((await withBackup(() => later(200, "main"), async () => "backup", 10)).value, "backup");
  assert.equal((await withBackup(() => later(40, "main"), () => later(300, "backup"), 10)).value, "main");
  // The backup fails while the main is still working: keep waiting for the main.
  assert.equal((await withBackup(() => later(60, "main"), async () => { throw new Error("down"); }, 10)).value, "main");
});

test("ArcGIS Online is never sent a record limit (some maps hang on it); the limit is applied to the reply", async () => {
  const { app, fetch } = appWith({ "example": features({ n: 1 }, { n: 2 }, { n: 3 }) });
  const ask = app.get("arcgisFeatures");
  const online = await ask("https://services5.arcgis.com/example/query", { resultRecordCount: "2" }, "x");
  assert.equal(fetch.calls[0].url.includes("resultRecordCount"), false);
  assert.equal(online.features.length, 2);
  assert.equal(online.more, true);
  await ask("https://gis.example.gov/query", { resultRecordCount: "2" }, "x");
  assert.ok(fetch.calls[1].url.includes("resultRecordCount=2"));   // other servers still get it
});

/* ---- each backup ---- */

test("backupCounty reads the state, county and tract out of the FCC block number", async () => {
  const { app } = appWith({ "geo.fcc.gov": json({ Block: { FIPS: "480539603012025" }, County: { name: "Burnet County" }, State: { code: "TX" } }) });
  assert.deepEqual(plain(await app.get("backupCounty")(30, -98)), { county: "Burnet", state: "TX", stateFips: "48", countyFips: "053", tractGeoid: "48053960301" });
});

test("backupFlood: an empty answer is a failure, never low risk; the copy's wording for shaded X is understood", async () => {
  const flood = (...rows) => appWith({ "Flood_Hazard": features(...rows) }).app.get("backupFlood")(30, -98);
  await assert.rejects(() => flood(), /cannot tell low risk from not mapped/);
  assert.deepEqual(plain(await flood({ FLD_ZONE: "AE", SFHA_TF: "T", STATIC_BFE: 10 })), { zone: "AE", sfha: true, bfeFt: 10 });
  for (const subtype of ["0.2 Percent Annual Chance Flood Hazard", "0.2pct Annual Chance Flood Hazard in Coastal Zone"]) {
    const spot = plain(await flood({ FLD_ZONE: "X", ZONE_SUBTY: subtype, SFHA_TF: "F", STATIC_BFE: null }));
    assert.deepEqual(spot, { zone: "X (shaded)", sfha: false, bfeFt: null });   // no elevation must not become 0 feet
  }
});

test("backupTerrain reads heights out of the tile's colors", async () => {
  const { app } = appWith({});
  // A made-up tile: every pixel is 100 m high, except 60 m north (3 m higher) and 60 m south (3 m lower).
  const pixelAt = (north) => plain(app.get("terrainPixel")(...app.get("offsetPoint")(30, -98, north, 0)));
  const tiles = {};
  const paint = ({ tile, index }, meters) => { tiles[tile] = tiles[tile] || new Uint8ClampedArray(256 * 256 * 4).map((_, i) => [128, 100, 0, 255][i % 4]); tiles[tile].set([128, meters, 0], index); };
  paint(pixelAt(0), 100); paint(pixelAt(60), 103); paint(pixelAt(-60), 97);
  app.get("(tiles) => { readTerrainTile = async (tile) => tiles[tile]; }")(tiles);
  assert.deepEqual(plain(await app.get("backupTerrain")(30, -98)), { elevationFt: 328.1, slopePct: 5, slopeFacing: "south" });
});

test("terrainPixel finds the right map tile", () => {
  // Checked against the live tile for this spot in Burnet, Texas, which gave the USGS elevation to within a foot.
  assert.equal(appWith({}).app.get("terrainPixel")(30.75, -98.23).tile, "15/7442/13440");
});

test("the backup soil map gives the rating and bedrock in inches, and leaves the water table unknown", async () => {
  const { app } = appWith({ "USA_Soils": features({ muname: "Doss", drclassdcd: "Well drained", engstafdcd: "Very limited", brockdepmin: 43, engdwobdcd: "Somewhat limited" }) });
  assert.deepEqual(plain(await app.get("backupSoil")(30, -98)), { soilName: "Doss", drainageClass: "Well drained", septicRating: "Very limited" });
  const details = await app.get("backupSoilDetails")(30, -98);
  assert.equal(details.bedrockDepthIn, 17);
  assert.equal(details.interps.dwellings, "Somewhat limited");
  assert.equal(app.get("depthText")(details.waterTableDepthIn), "not known");   // not "none listed"
  assert.equal(app.get("depthText")(null), "none listed");
});

test("NASA weather backup: rain in inches, missing days skipped, snow unknown rather than zero", async () => {
  const lastYear = new Date().getFullYear() - 1;
  const table = { PRECTOTCORR: {}, T2M_MIN: {}, T2M_MAX: {}, ALLSKY_SFC_SW_DWN: {} };
  for (let t = Date.UTC(lastYear - 9, 0, 1); t <= Date.UTC(lastYear, 11, 31); t += 86400000) {
    const day = new Date(t).toISOString().slice(0, 10).replace(/-/g, "");
    Object.assign(table, { PRECTOTCORR: Object.assign(table.PRECTOTCORR, { [day]: 2.54 }), T2M_MIN: Object.assign(table.T2M_MIN, { [day]: 10 }),
      T2M_MAX: Object.assign(table.T2M_MAX, { [day]: 20 }), ALLSKY_SFC_SW_DWN: Object.assign(table.ALLSKY_SFC_SW_DWN, { [day]: 5 }) });
  }
  table.PRECTOTCORR[`${lastYear}0101`] = -999;
  const { app } = appWith({ "power.larc.nasa.gov/api/temporal/daily": json({ properties: { parameter: table } }) });
  assert.equal(await app.get("backupRain")(30, -98), 36.5);   // 0.1 inch a day
  const { climate, solar } = plain(await app.get("backupClimate")(30, -98));
  assert.equal(climate.snowInchesPerYear, null);
  assert.equal(climate.julyHighF, 68);
  assert.equal(solar.sunHoursPerDay, 5);
});

test("backupInternet finds the block, then its consumer offers", async () => {
  const { app, fetch } = appWith({
    "FeatureServer/4/query": features({ GEOID: "480539603005045" }),
    "FeatureServer/5/query": features({ ProviderName: "Fast Fiber", TechCode: 50, DownSpeed: 300, UpSpeed: 75 }, { ProviderName: "Sat", TechCode: 60, DownSpeed: 500, UpSpeed: 3 }),
  });
  const out = plain(await app.get("backupInternet")(30, -98));
  assert.equal(out.bestMbps, 300);   // satellite does not count
  assert.equal(out.blockCode, "480539603005045");
  assert.ok(decodeURIComponent(fetch.calls[1].url).includes("ServiceType='C'"));
});

test("backupHardiness: ZIP from the Census map, or the whole zone when the zone file is down", async () => {
  const zip = features({ ZCTA5: "78611" });
  const good = appWith({ "tigerweb": zip, "phzmapi": json({ zone: "8b", temperature_range: "15 to 20" }) }).app;
  assert.equal((await good.get("backupHardiness")(30, -98)).zone, "8b");
  const whole = appWith({ "tigerweb": zip, "phzmapi": { status: 500, body: "x" }, "Hardiness_Zones": features({ full_zone: "8", trange: "10 to 20" }) }).app;
  assert.deepEqual(plain(await whole.get("backupHardiness")(30, -98)), { zone: "8", tempRange: "10 to 20", zip: null, vintage: "2023" });
});

test("backupPublicLand leaves out proclamation boundaries and spells out the names", async () => {
  const { app, fetch } = appWith({ "PADUS_Public_Access": features({ Unit_Nm: "Hill Park", MngNm_Desc: "City Land", DesTp_Desc: "Local Park", Pub_Access: "OA", GIS_Acres: 48 }) });
  const out = plain(await app.get("backupPublicLand")(30, -98));
  assert.deepEqual(out, { withinMiles: 0, areas: [{ name: "Hill Park", manager: "City Land", type: "Local Park", access: "Open", acres: 48 }] });
  assert.equal(new URL(fetch.calls[0].url).searchParams.get("where"), "Category IN ('Fee','Easement','Designation')");
});

test("backupPlaces: closest match by kind, schools asked once, and kinds it cannot answer are left out", async () => {
  const place = (osm_key, osm_value, name, lat) => ({ geometry: { coordinates: [-98, lat] }, properties: { osm_key, osm_value, name } });
  const { app, fetch } = appWith({
    "amenity:school": json({ features: [place("amenity", "school", "Oak Elementary School", 30.1), place("amenity", "school", "Oak High School", 30.2)] }),
    "shop:supermarket": json({ features: [] }),
    "q=Costco": json({ features: [place("shop", "wholesale", "Costco", 33)] }),   // about 200 miles away
  });
  const kinds = app.get("PLACE_KINDS").filter((kind) => ["grocery", "elementary", "middle", "high", "costco", "pediatrician"].includes(kind.key));
  const out = plain(await app.get("backupPlaces")(30, -98, kinds));
  assert.equal(out.elementary.name, "Oak Elementary School");
  assert.equal(out.high.name, "Oak High School");
  assert.equal(out.middle, null);
  assert.equal(out.grocery, null);                // it looked and there is none
  assert.equal(out.costco, null);                 // too far to count as nearby
  assert.equal("pediatrician" in out, false);     // it cannot look, so "not looked up"
  assert.equal(fetch.calls.filter((c) => c.url.includes("amenity:school")).length, 1);
});

test("addRoutes: drives the main server did not answer come from the backup server", async () => {
  const { app, fetch } = appWith({ "router.project-osrm.org": { status: 503, body: "x" },
    "routing.openstreetmap.de": json({ code: "Ok", routes: [{ distance: 16093.44, duration: 900 }] }) });
  const parcel = { lat: 30, lon: -98, site: { places: { grocery: { lat: 30.1, lon: -98 } } } };
  await app.get("addRoutes")(parcel, []);
  assert.equal(parcel.site.places.grocery.driveMin, 15);
  assert.equal(parcel.site.backups.routes, true);
  assert.equal(fetch.calls.length, 2);
});

test("countyTaxRate: works with no Census key through Census Reporter, and still asks for a key if that fails too", async () => {
  const reporter = json({ release: { years: "2020-2024" }, geography: { "05000US48053": { name: "Burnet County, TX" } },
    data: { "05000US48053": { B25103: { estimate: { B25103001: 3639 } }, B25077: { estimate: { B25077001: 344000 } } } } });
  const refused = { status: 400, body: "no key" };
  const rate = plain(await appWith({ "api.census.gov": refused, "censusreporter": reporter }).app.get("countyTaxRate")("48", "053", ""));
  assert.deepEqual([rate.ratePct, rate.year, rate.backup], [1.06, 2024, true]);
  const none = plain(await appWith({ "api.census.gov": refused, "censusreporter": { status: 500, body: "x" } }).app.get("countyTaxRate")("48", "053", ""));
  assert.equal(none.needsKey, true);
});

test("drought, wind and the school district carry their own backup mark", async () => {
  const { app } = appWith({ "USDM_current": { status: 500, body: "x" }, "US_Drought_Intensity": features({ dm: 2, ddate: Date.UTC(2026, 11, 15) }),
    "climatology": { status: 500, body: "x" }, "open-meteo": json({ daily: { wind_speed_10m_mean: [8, 9], relative_humidity_2m_mean: [60, 70] } }),
    "TEA_TX": { status: 500, body: "x" }, "TIGERweb/School": features({ NAME: "Blanco Independent School District" }) });
  const more = plain(await app.get("lookupMore")({ lat: 30, lon: -98 }, "", ["drought", "wind"]));
  assert.deepEqual(more.drought, { level: "D2", name: more.drought.name, date: "2026-12-15", backup: true });
  assert.deepEqual(more.wind, { windMph: 8.5, humidityPct: 65, backup: true });
  assert.deepEqual(more.failed, []);
  const texas = plain(await app.get("lookupTexas")(30, -98, ["schoolDistrict"]));
  assert.deepEqual(texas.schoolDistrict, { name: "Blanco Independent School District", backup: true });
});

/* ---- saying so ---- */

test("the source list names the backup that was used, and every backup entry explains what is different", () => {
  const { app } = appWith({});
  const parcel = { state: "TX", site: { floodZone: "AE", annualRainIn: 31, backups: { flood: true }, taxRate: { ratePct: 1, year: 2024, backup: true } } };
  assert.deepEqual(plain(app.get("sourceKeysUsed")(parcel)), ["county", "floodBackup", "rain", "taxRateBackup"]);
  assert.match(app.get("sourceVintage")("taxRateBackup", parcel.site), /ACS 2024/);
  const table = plain(app.get("DATA_SOURCES"));
  const backups = Object.keys(table).filter((key) => key.endsWith("Backup"));
  assert.equal(backups.length, 17);
  for (const key of backups) {
    assert.ok(table[key.replace("Backup", "")], `${key} has a main source`);
    assert.match(table[key].note, /\.$/, `${key} has a note`);
  }
});
