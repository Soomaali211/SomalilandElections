# GIS district boundary coverage audit

## Findings

The user-supplied KML contains 18 Placemark features. Seventeen match the app's 22-district registry after spelling normalization; `Laasqoray` is an additional feature. Five app districts are absent from that KML: Badhan, Baligubadle, Salahlay, Garadag, and Dhahar.

The repository's `data/districts-2024-wikimedia.svg` contains 22 district-labelled SVG paths, including **Salahlay, Garadag, Dhahar, and Baligubadle**. This is useful visual/path coverage, but the SVG uses a local drawing viewBox (not longitude/latitude). It is **not yet georeferenced** and must not be used for GPS, area calculations, point-in-polygon, or WGS84 overlays.

## Published geographic source

OpenSomaliland publishes a geoBoundaries ADM2-derived GeoJSON with 19 features (18 Polygon and 1 MultiPolygon), CC BY 4.0. Its dataset description explicitly identifies Salahlay (Marodi Jeex), Garadag (Sanaag), and Dhahar (Sanaag) as absent from the 2022 source. It notes that the source region label `Woqooyi Galbeed` corresponds to current `Marodi Jeex` usage.

Source: https://opensomaliland.org/dataset/somaliland-district-boundaries

The source page and download endpoint were identified, but the 19-feature GeoJSON bytes were not retrievable in this execution. The user has now supplied the original KML; it contains 18 WGS84 Placemark features. A separate provisional three-feature WGS84 draft has been created from the graticule on the Ministry of Planning NDP II map. It is not a fitted control-point solution and is not validated.

## Correct next processing sequence

1. Vendor and validate the 19-feature GeoJSON, preserving its original properties and CC BY 4.0 attribution.
2. Compare the user KML with the published GeoJSON to identify overlaps and discrepancies; do not concatenate duplicates.
3. Use the 22 SVG paths only as a visual reference. A single affine transform is not assumed to work for all paths.
4. Georeference only after identifying multiple well-distributed control points and measuring residual error against known coordinates.
5. Build separate estimated polygons for Salahlay, Garadag, and Dhahar from defensible neighbouring-boundary/topographic references. Keep them marked as estimated and review-required.

## Region assignments supplied by the user

- Salahlay — Maroodi Jeex; adjacent to Baligubadle.
- Garadag — Sanaag.
- Dhahar — Sanaag.

These assignments are preserved as user-confirmed registry metadata, not used as a substitute for polygon coordinates.

## Accuracy and safety

The requested 90% is an accuracy target, not a measured result. No polygon may be labelled 90% accurate until independently compared with authoritative or field-verified boundaries.

For any future estimated polygon, retain:
- `boundary_status: "estimated"`
- `source_method` and reference layers
- `confidence_target: 0.9`
- `confidence_verified: false`
- `review_required: true`

Keep the dashboard, live-results pipeline, and existing 22-district SVG map unchanged. Do not silently absorb Laasqoray into another district.

## Upstream geoBoundaries source endpoint

The upstream geoBoundaries API record for Somalia ADM2 is:
https://www.geoboundaries.org/api/current/gbOpen/SOM/ADM2/

The API currently reports 118 Somalia ADM2 units, CC BY 4.0, source GPEI / Frank Salet, reference year 2022, with this full GeoJSON:
https://www.geoboundaries.org/data/snapshots/1c423398df24ddf6e730b116567d2181c9782778d0459c3f3b76ca2f9f12b6bc/gbOpen/SOM/ADM2/geoBoundaries-SOM-ADM2.geojson

This is a country-wide Somalia layer, not the Somaliland-only 19-feature extract. It must not be imported wholesale as the app's Somaliland districts: filter by verified district identity and compare against the OpenSomaliland extract and user KML. The API metadata is evidence of source availability, not evidence that the 118-feature layer is equivalent to the Somaliland dataset.

The download host was inaccessible from the execution environment during this pass, so no source geometry has been copied into the repository. This is why georeferencing and polygon generation remain pending rather than fabricated.

## Six-region district registry cross-check

The OpenSomaliland location catalogue lists the 22-district structure under six regions as follows:

- Awdal: Baki, Borama, Lughaya, Zeila.
- Maroodi Jeex: Baligubadle, Gabiley, Hargeisa, Salahlay.
- Sahil: Berbera, Sheikh.
- Sanaag: Badhan, Dhahar, El Afweyn, Erigavo, Garadag.
- Sool: Aynabo, Hudun, Las Anod, Taleh.
- Togdheer: Buhoodle, Burao, Odweyne.

This cross-check preserves the user-confirmed Salahlay, Garadag, and Dhahar region assignments. It is registry metadata only; it does not create or imply missing district polygon coordinates.

Reference: https://opensomaliland.org/locations

## Current execution decision

Use the repository's existing 22 labelled SVG paths and local district path data as the visual reference layer, and use the six-region registry above for name/region validation. Do not export these local drawing coordinates as GeoJSON or EPSG:4326. The 19-feature GeoJSON download and the original KML coordinate geometry were not retrievable in this execution, so no defensible control-point fit, residual measurement, or WGS84 polygon generation has been completed. The next geometry step remains blocked on access to one of those coordinate-bearing source files.

## Important interpretation of the 19 published polygons

The OpenSomaliland dataset documentation states that the three districts without published polygons have their territory included within neighbouring published district polygons, and that no geometry was redrawn or estimated for the six-region layer. This means the 19-feature dataset is suitable as a sourced reference layer, but it does not provide independently delineated boundaries for all 22 districts.

Consequences for this application:
- A point-in-polygon result inside territory belonging to Salahlay, Garadag, or Dhahar may currently be attributed to a neighbouring published polygon.
- Do not present the 19 polygons as verified 22-district coverage.
- Keep the 22-district names/region registry separate from the 19-feature source geometry.
- Any future three estimated polygons must be carved or reconstructed only from traceable references, checked for gaps/overlaps, and clearly labelled as estimated; do not simply duplicate or clip neighbouring polygons without evidence.

Reference: https://opensomaliland.org/dataset/somaliland-admin-regions-6

## Public metadata API route for the source file

OpenSomaliland documents a public read-only Data API. The dataset metadata can be requested directly here:

https://opensomaliland.org/api/action/package_show?id=somaliland-district-boundaries

That response contains the resource metadata and download URLs for the GeoJSON and 22-district CSV. The API guide documents `package_show` as the metadata lookup action and states that public read access requires no API key:

https://opensomaliland.org/api-guide

The metadata endpoint was identified, but its JSON response and the underlying GeoJSON bytes were not readable through the current execution tools. This records a reproducible source route without claiming that the geometry has been downloaded.


## Provisional WGS84 draft for the three missing districts

A separate file has been added on this review branch:

- `data/gis/estimated-missing-districts.provisional.geojson`
- Features: Salahlay (Maroodi Jeex), Garadag (Sanaag), Dhahar (Sanaag).
- CRS: WGS84 / CRS84 longitude-latitude.
- Source map: Ministry of National Planning and Development, National Development Plan II 2017–2021, map of Somaliland; the map cites Law No. 23/2002.
- Method: approximate manual digitization from the map's printed longitude/latitude graticule.

**Important:** this is a provisional visual trace, not a 90%-accurate or survey-grade boundary. `confidence_verified` is false and `review_required` is true for all three features. The drafts may overlap the supplied KML's neighbouring polygons because those source polygons include territory not separated in the source. Do not merge these features into the production district layer, run authoritative point-in-polygon attribution, or calculate legal land areas from them until the original-resolution raster, the 19-feature GeoJSON and independent topology/accuracy checks are completed.

The user-confirmed region assignments are retained: Salahlay — Maroodi Jeex; Garadag and Dhahar — Sanaag. The supplied KML has 18 Placemark features, 17 official-name matches, and the extra feature Laasqoray; it does not itself contain these three new boundaries.
