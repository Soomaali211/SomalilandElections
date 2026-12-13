# GIS district boundary coverage audit

## Findings

The user-supplied KML contains 18 Placemark features. Seventeen match the app's 22-district registry after spelling normalization; `Laasqoray` is an additional feature. Five app districts are absent from that KML: Badhan, Baligubadle, Salahlay, Garadag, and Dhahar.

The repository's `data/districts-2024-wikimedia.svg` contains 22 district-labelled SVG paths, including **Salahlay, Garadag, Dhahar, and Baligubadle**. This is useful visual/path coverage, but the SVG uses a local drawing viewBox (not longitude/latitude). It is **not yet georeferenced** and must not be used for GPS, area calculations, point-in-polygon, or WGS84 overlays.

## Published geographic source

OpenSomaliland publishes a geoBoundaries ADM2-derived GeoJSON with 19 features (18 Polygon and 1 MultiPolygon), CC BY 4.0. Its dataset description explicitly identifies Salahlay (Marodi Jeex), Garadag (Sanaag), and Dhahar (Sanaag) as absent from the 2022 source. It notes that the source region label `Woqooyi Galbeed` corresponds to current `Marodi Jeex` usage.

Source: https://opensomaliland.org/dataset/somaliland-district-boundaries

The source page and download endpoint were identified, but the file could not be retrieved in this execution. Therefore no GeoJSON was imported and no georeferencing transform has been fitted yet.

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
