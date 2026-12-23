# Homestead Land Screener

**It began purely as an experiment in directing AI to build a working project. It has become a tool my family needs, to help us find a potential home where we can put down roots.** I set the goals and test the results; an AI assistant (Claude) writes the code.

**Live site:** https://jnicholas1692.github.io/Vibed_HomeStead_Screener/

## What it does

It screens land parcels anywhere in the United States using free public data. Enter a street address or pick a spot on the map, and the app looks up flood risk, soil and septic suitability, slope, rainfall, internet service, natural hazard ratings, soil details, frost dates and solar hours, road access, wetlands, public land, groundwater, county tax rate, plant hardiness zone, the nearest airport, shops, schools and emergency services. It then scores each parcel against criteria you set, and you can compare parcels side by side and print a report.

It is a plain website: HTML, CSS and JavaScript with no build step and no server. Your parcels and criteria are saved in your own browser (localStorage). Nothing is uploaded to an account.

## About this project

What was once purely an experiment turned into something we needed. I started it to see how far a working tool can get when the person in charge directs the work instead of writing the code. Then it became part of my family's search for a potential home, a place to put down roots.

We are looking for about 10 acres in central Texas. The questions the tool answers are the ones we have to ask about each property: whether it floods, whether the soil will take a septic system, how far the hospital and the schools are, and what it might cost each month. That raised the bar for the project, because a wrong answer now matters to us.

How the work is divided:

- **I direct:** I decide what to build and what matters, try each version on real listings, report what is wrong, and approve every release.
- **The AI builds:** Claude writes the code, the tests and the documentation, checks that each public data service really answers from a browser, and reports what it could not verify.

Much of the direction comes from using the tool. For example, a children's dentist showed up as the nearest pediatrician, addresses copied from listings would not load, and a printed comparison lost a column. Each of those became a fix, with tests so it stays fixed.

The project's history is part of the exercise, and you can read it here:

- [`SPEC.md`](SPEC.md) lists every numbered requirement and when it was added.
- [`CLAUDE.md`](CLAUDE.md) is the brief the AI reads at the start of each session: the rules it must follow and what earlier sessions learned.
- The [version history](#version-history) below and the commits show how it grew, one request at a time.

It is still a learning project, not a finished product or professional advice, even though we rely on it to narrow our search.

- The data comes from free public sources and can be wrong, out of date or missing. Treat every result as a starting point and check it with the county, the surveyor, the lender and the agencies named in each report section before you rely on it.
- Some of those free services are slow, busy or change without notice, so a lookup that fails today may work tomorrow.
- Everything stays in your own browser. There is no account and no server of mine. The address box sends what you type to photon.komoot.io for suggestions (Photon also finds nearby places when the main map servers are down), and pressing Add sends the address to the US Census Bureau and, if needed, OpenStreetMap's Nominatim; each lookup talks to the public service named in its report section.

## Features

- Add a parcel by address or by clicking the map; data is looked up automatically
- Edit a parcel's name, address, location, acres or price later; the score and cost update, and moving the pin looks the data up again
- Refresh data asks again only for what is missing (lookups that failed, pieces that did not load, drive times that were estimated, data added in newer versions); Refresh all looks everything up again
- Backup sources for most of the data, used when the main service is down or slow; the report says when one was used and what is different about it
- Choose the order of the report sections in Settings
- Monthly cost with a dollar down payment, compared across your land loan and 30-year conventional and FHA home loans
- USDA loan area (Yes or No) from USDA Rural Development's eligibility map
- Score from 0 to 100 from the criteria you tick in Settings: each ticked criterion counts the same, and you can switch on a dealbreaker for any of them
- Choose the order of your criteria (drag or Up and Down): each report opens with a summary of them in that order, the first few become columns in the parcel list, and the compare table starts with them
- Set each scoring range with a two-ended slider (green where a value scores full marks, red where it scores zero) or type exact numbers in its two boxes; they stay in step
- Tick what you plan to do with the land (homestead, farm, small vegetable garden, backyard livestock, residential home) to see recommended ranges and criteria, then apply them with one click; with several uses, the stricter value wins
- Twelve criteria to choose from: septic, slope, rain, airport drive, price, internet, flood risk, groundwater depth, natural hazard rating, hospital drive, grocery drive, and ag or wildlife valuation
- Tick a parcel's tax exemptions (ag, wildlife, homestead, or none) from the listing or the appraisal district; Texas parcels link to their county appraisal district with the property ID to ask about
- For Texas parcels: acres left blank are filled in from the appraisal district, plus the appraised land, improvement and total values, the year built, and an estimated yearly tax before exemptions
- Flood zone shown as a plain Yes or No with the zone, plus FEMA's special flood hazard flag and the base flood elevation when FEMA gives one
- Nearest airport from about 100 major US airports, or your own list
- Nearest grocery store, hardware store, Costco, feed store and vet, with real road drive times
- Nearest elementary, middle and high school
- Nearest fire station, police or sheriff, and emergency hospital
- FEMA natural hazard ratings for all 18 hazards FEMA rates (tornado, wildfire, hail, flooding, earthquake and more), plus FEMA's social vulnerability and community resilience ratings
- Federal disaster declarations for the county in the last 10 years
- People and community for the neighborhood (census tract) next to the whole county: population, age, under 18, income, poverty, college degrees, working from home, broadband and home value, with no key needed
- Tick who is moving with you (expecting or a newborn, baby or toddler, pre-K or kindergarten, elementary, middle or high school) to add a Family needs section: for Texas parcels the nearest hospitals the state designates for delivering babies and for newborn intensive care, with their levels; the nearest OB-GYN, pediatrician, pharmacy, child care, preschool, library and playground; and what to know at each age, with links to the Texas child care search and school report cards
- Crime reported by the county sheriff to the FBI for the last full year, per 100,000 people next to Texas and the US (needs a free api.data.gov key in Settings)
- Which way the ground slopes, and how fast water soaks through the soil
- For Texas parcels, the appraisal district's parcel outline drawn on the map
- USDA plant hardiness zone
- Soil details (texture, depth to bedrock and water, shrink-swell, building ratings)
- Frost dates, frost-free days, days over 100 F, snow, and solar hours
- Nearest road and nearest paved public road, with backups when the free map servers are busy: the Census Bureau's TIGER road map, then the OSRM routing server's nearest road
- Mapped wetlands, and nearby public and protected land
- Groundwater depth at the nearest USGS monitoring wells
- County property tax rate (needs a free Census key; Settings links straight to the Census sign-up page) used in the cost estimate
- Every section of the report names its data source, link and date
- Hover over (or tap, or tab to) a dotted label to see in plain words what the data means and who supplies it
- Sort, filter by status, and hide dealbreakers
- Choose which of your criteria are columns in the parcel list (the Columns menu), sort by any criterion low to high or high to low (the Sort menu, or the arrow in a column heading), and filter by a criterion's value (for example slope at most 10%); parcels with no data for it stay visible
- Compare up to three parcels side by side
- Rough monthly and start-up cost estimate from rates you set
- Print a parcel summary, or copy it as text to send to someone
- The page footer shows the app's version and the date it was last updated

## Data sources (all free, no API keys)

| What | Source |
| --- | --- |
| Address to coordinates, county and state | US Census Geocoder |
| Flood zone | FEMA National Flood Hazard Layer |
| Elevation and slope | USGS Elevation Point Query Service |
| Soil and septic rating | USDA Soil Data Access |
| Rainfall | Open-Meteo historical archive |
| Internet providers and speeds | FCC Area API and FCC open data (June 2021) |
| Nearby places, schools, fire, police, hospitals | OpenStreetMap through the Overpass API |
| Natural hazard ratings | FEMA National Risk Index (census tract layer) |
| Plant hardiness zone | USDA 2023 map data through phzmapi.org (by ZIP code) |
| Drive times | OpenStreetMap through the OSRM public demo server |
| Soil details | USDA Soil Data Access |
| Frost, climate, solar | Open-Meteo historical archive (10 years) |
| Road access | OpenStreetMap through the Overpass API; backups: US Census TIGER roads (TIGERweb), then the OSRM nearest road |
| Wetlands | US Fish and Wildlife Service National Wetlands Inventory |
| Public and protected land | USGS Protected Areas Database (PAD-US) |
| Groundwater | USGS Water Data API |
| Disaster declarations | OpenFEMA Disaster Declarations Summaries |
| People and community | Census Reporter (US Census Bureau American Community Survey 5-year estimates) |
| Crime | FBI Crime Data Explorer (free api.data.gov key) |
| Delivery and newborn care hospitals (Texas) | Texas Department of State Health Services, maternal and neonatal designated hospitals (EMS/Trauma Systems map) |
| County property tax rate | Census American Community Survey (free API key) |

## Privacy

There is no account and no backend. To look up a parcel, the app sends that parcel's address or coordinates directly from your browser to the services above (Census, FEMA, USGS, USDA, US Fish and Wildlife Service, Open-Meteo, FCC, Overpass, OSRM and phzmapi.org). If you add a free Census API key in Settings, it is stored in your browser and sent only to the Census. Nothing is sent anywhere else, and your notes and criteria never leave your browser. Use Export in the app to back up your parcels, because clearing your browser data erases them.

## Limits to know about

- This is a screening aid, not a survey. Confirm flood, soil, septic, water, access and internet with the county, the providers and licensed professionals before buying.
- FCC internet data is from June 2021, reported per census block. It likely overstates rural coverage and has no Starlink.
- OpenStreetMap is edited by volunteers. Rural shops are often missing, so "none found" does not prove there is none.
- The OSRM demo server is for light use. If it does not answer, drive times fall back to estimates and the app says so.
- The free OpenStreetMap (Overpass) servers are often busy. A server that fails rests for a few minutes so the app goes straight to another, and road access falls back to the Census TIGER road map, which does not record surfaces, so only highways count as paved there.
- Rainfall, price and slope settings that count as good depend on the region. Set the criteria for where you are searching.
- Cost estimates use placeholder rates you can edit. They are not quotes.
- School levels are worked out from OpenStreetMap grades, level tags or names, and the app cannot tell which school serves your address. Ask the district.
- Volunteer fire departments are often missing from OpenStreetMap, and a listed hospital may not have a full emergency room. Call to confirm.
- FEMA hazard ratings describe a census tract compared with the rest of the US. They are not forecasts and do not replace the parcel's flood zone.
- The hardiness zone is looked up by ZIP code, from a volunteer-run copy of the 2023 USDA data, so it can differ a little from your exact lot.
- Schools, hazards, hardiness zone and everything added in v1.3 are shown but not scored.
- Soil, climate, wetlands, protected land and groundwater describe a point, a model grid or a nearby well, not your whole lot. Road data shows a road nearby, not legal access.
- Hospitals that deliver babies are only known for Texas (from the state's designation list). Doctors' offices, child care and preschools are thinly mapped in OpenStreetMap, so "none found" often means "not on the map".
- Exemptions and the taxable value after exemptions are not in the free statewide Texas parcel data. Tick exemptions yourself from the listing or the appraisal district; the yearly tax shown for Texas parcels is before exemptions and ag valuation, so a real bill can be much lower.
- The county tax rate is a median for homes. Vacant land, farm exemptions and special districts can make a real bill very different.

## Run it

Open `index.html` in a browser, or serve the folder:

```
python3 -m http.server 8000
```

then visit http://localhost:8000.

## Test it

Unit tests need Node 20 or newer:

```
npm test
```

Browser tests need Python 3.9 or newer and Playwright. They open the site in Chromium with every outside data service replaced by a fake answer, so they never touch the real services (the map library still loads from unpkg). They serve the site on port 8765, so that port must be free.

```
python -m pip install playwright
python -m playwright install chromium
python test_site.py
```

Add `--headed` to watch the browser. Passing tests cannot prove a real service still answers, so spot-check the live site after a release.

## Version history

- **v2.0.0** Scoring is a 10-point skill tree with a dealbreaker switch on every criterion; flood zone is a Yes or No instead of a score; Settings has Scoring, Costs and loans, and Report layout tabs; the Save, Reset and Close buttons (and the Add and Compare buttons) stay pinned at the top
- **v2.0.1** Groundwater now uses the new USGS Water Data API (the old service was retired); it shows the nearest wells with their last measurement date and age, and warns when all readings are over 10 years old
- **v2.0.2** The main page links to the GitHub repository
- **v2.1.0** Hover explanations on every data point and Settings option; hunting removed; a Texas details section (parcel record, groundwater district, school district, wells, pipelines, oil and gas, Edwards zone) shown only for Texas parcels; a More local conditions section (county profile, drought, weather alerts, wind, facilities); report grouped into collapsible categories. 133 unit tests.
- **v2.2.0** A Get a free Census API key link right under the key box in Settings; the page footer shows the version and the date of the last update. 136 unit tests.
- **v2.16.0** Reports fill in sooner when the free map servers are slow: the tax rate, more local conditions and Texas details now start as soon as the county is known instead of after nearby places, roads and drive times, and road access asks the Census roads too when OpenStreetMap has not answered in 25 seconds (those say less about road surfaces). 232 unit tests, 304 browser checks.
- **v2.15.1** The note on the elevation backup now says how far off it can be. At 8 Texas test spots its elevation was up to 8 ft off and its slope usually within 3 points, but a steep spot showed 12% where the USGS said 27%, so check the slope before relying on it. 229 unit tests, 304 browser checks.
- **v2.15.0** Backup sources: when a main data service fails or is slow, 17 parts of the report now try a second source (flood zone, elevation, soil, rain, climate, internet, nearby places, drive times, public land, wetlands, hardiness zone, county, tax rate, drought, wind and the Texas school district), and the report says which parts came from one and how it differs. Public land no longer times out: the app's own request was making the map service hang. The soil ratings for homes, roads, ponds, excavations and lagoons load for the first time; the request had always been refused. The county tax rate no longer needs a Census key. 229 unit tests, 304 browser checks.
- **v2.14.0** A progress bar across the top of a report while its data is looked up: how many lookups have finished, the percent, and a bar that stays in view as you scroll and goes away when they are done (not printed). The README tells how the experiment became a tool for a family's home search. 211 unit tests, 289 browser checks.
- **v2.13.0** Easier to print and read: each report section's note is now a short line, with the full explanation on a More label you hover over or tap; a printed comparison fits the page with every column whole; a printed report leaves out the per-section Source lines (the list at the end names them all), sets values side by side and lists sources in two columns. On test data a report went from 10 pages to 7 and a comparison of three from 4 pages to 2. 211 unit tests, 282 browser checks.
- **v2.12.0** Addresses copied from listings are found more often and placed more honestly: odd spaces, line breaks and site names are cleaned off; TBD, 0, Lot and Tract are understood; every answer's street is checked, because the Census sometimes answered with another street; OpenStreetMap's Nominatim is the backup. A spot found only by its street gets an Approximate location notice in its report. A street not found adds nothing and opens the map at its ZIP or town to pick the spot. 211 unit tests, 277 browser checks.
- **v2.11.0** A row of jump buttons under the report's buttons, one for each section shown plus Data sources and Your notes, that scrolls to the section and opens its category if closed; not printed, and one sideways-scrolling line on narrow screens. When crime figures fail, the report now says why (the key's hourly limit, the FBI's service down or slow), and the year before is also tried when the FBI's service does not answer at all. 200 unit tests, 274 browser checks.
- **v2.10.0** Pediatricians only: children's dentists (tagged pediatric dentistry, or as dentists) no longer count as the nearest pediatrician, and a dentist saved that way before is forgotten so Refresh data looks the pediatrician up again; the main labels say address instead of parcel (Add address, Ranked addresses, Compare addresses); a Clear addresses button removes every saved address but keeps your API keys, criteria and other settings. 198 unit tests, 269 browser checks.
- **v2.9.0** Who is moving with you: six family ages in Settings, a Family needs report section with Texas-designated delivery and newborn care hospitals (levels and drive time), nearby OB-GYNs, pediatricians, pharmacies, child care, preschools, libraries and playgrounds (looked up only for the ages you tick), and advice for each age; three new optional criteria (delivery hospital, pediatrician and child care drive). 195 unit tests, 265 browser checks.
- **v2.8.0** A Columns menu to add or remove list columns from your ticked criteria; sorting by any criterion both ways, from the Sort menu or a column heading's arrow; a value filter (at most or at least) that never hides a parcel with no data; all remembered in the browser. 188 unit tests, 247 browser checks.
- **v2.7.1** After an update, browsers load all of the page's new files together instead of mixing cached old ones with new ones for a few minutes (each script and stylesheet link carries the version number). 184 unit tests.
- **v2.7.0** A People and safety category: People and community (tract and county survey figures from Census Reporter, no key) replaces the county profile that needed a Census key, and Crime shows what the county sheriff reported to the FBI, compared with Texas and the US, once you add a free api.data.gov key in Settings. 183 unit tests, 229 browser checks.
- **v2.6.1** On phones, tapping a dotted label opens its explanation and keeps it open until you tap somewhere else. Before, phones closed it at once, and tapping the words of a box (like Road detour factor) or a tick box jumped to the box or ticked it. 213 browser checks.
- **v2.6.0** Texas parcels fill in blank acres from the appraisal record and show the improvement value, year built and an estimated yearly tax before exemptions; tax exemptions (ag, wildlife, homestead, none) can be ticked on any parcel, with a link to the Texas county appraisal district; a new Ag or wildlife valuation criterion. The free statewide parcel data has no exemptions or taxable value, so those come from you (or a likely yes when a county marks the land category D1). 177 unit tests, 189 browser checks.
- **v2.5.0** Every scoring range in Settings is a two-ended slider linked to its two number boxes; a new "What will you use the land for?" section (homestead, farm, small vegetable garden, backyard livestock, residential home) shows recommended ranges under each slider and suggested criteria, with buttons to apply them. The recommendations are rules of thumb, not standards. 170 unit tests, 170 browser checks.
- **v2.4.0** Road access no longer fails when OpenStreetMap trims a road at the edge of the search area (the cause of most road failures); a busy or failing map server rests for a few minutes, remembered across reloads; backup road sources (Census TIGER roads, then the OSRM nearest road) when every OpenStreetMap server fails; Refresh data now asks again only for what is missing, and a new Refresh all button looks everything up again. 165 unit tests, 146 browser checks.
- **v2.3.0** Scoring is now a list of criteria you tick, each counting the same, in an order you choose (it replaces the 10-point skill tree; old settings convert once). Each report opens with a summary of your criteria in your order, the first three become list columns, and the compare table starts with them. Five new criteria (flood risk, groundwater depth, natural hazard rating, hospital drive, grocery drive). New data from services the app already used: FEMA's special flood hazard flag and base flood elevation, slope direction, soil permeability, FEMA social vulnerability and community resilience, and the Texas parcel outline on the map. New service: OpenFEMA disaster declarations for the county. 150 unit tests, 133 browser checks.
- **v2.2.1** A browser test suite (`test_site.py`, 105 checks with every data service faked) is now part of the repository; the rough cost labels have hover explanations; the Reset to defaults tip now says it saves at once and keeps your Census key. 136 unit tests.
- **v1.9.1** Drag the report sections into order in Settings (Up and Down still work)
- **v1.9.0** Down payment in dollars; asking price next to the name in the list; 30-year conventional and FHA payments beside your land loan; a USDA loan area Yes or No from USDA's eligibility map
- **v1.8.0** Edit a parcel's name, address, location, acres and price after adding it; choose the order of the report sections in Settings (the Criteria button is now Settings)
- **v1.7.0** Address suggestions as you type (US, from OpenStreetMap via photon.komoot.io); the parcel name defaults to the address
- **v1.6.0** A Delete button on every row of the parcel list; a lighter nearby-places query that the free map servers answer; a Clear data button that erases what the app saved in the browser
- **v1.5.0** The report opens at once and fills in as each lookup finishes; the Refresh, Print, Copy, Save, Delete and Close buttons stay pinned at the top; the free map servers are asked one request at a time
- **v1.4.0** Hover help: plain-language explanations for the labels in the report, the compare table and the score table
- **v1.3.0** Soil details, frost and climate, solar, road access, wetlands, public land, groundwater, county tax rate; the source of every piece of data shown on the report
- **v1.2.0** Schools, fire, police and hospitals, FEMA hazard ratings, USDA hardiness zone
- **v1.1.0** Works anywhere in the US; airport picker; nearby places; road drive times; sort and filter; compare; cost estimate; print and copy summary
- **v1.0.0** First release: address and map input, flood, soil, slope, rain, airport, internet, scoring
