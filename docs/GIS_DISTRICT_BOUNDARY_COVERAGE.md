# GIS district boundary coverage audit

## Result

The user-supplied `somaliland .kml` was parsed directly. It contains 18 Placemark features. Seventeen names match the app's 22-district registry after spelling normalization; `Laasqoray` is an additional feature and must not be silently treated as one of the app's 22 districts.

The five official registry districts absent from that KML are:

- Badhan
- Baligubadle
- Salahlay
- Garadag
- Dhahar

The OpenSomaliland district-boundaries catalogue publishes 19 of the 22 official districts from the 2022 geoBoundaries ADM2 source. It explicitly identifies Salahlay, Garadag, and Dhahar as the three missing polygons. Its published dataset is CC BY 4.0:
https://opensomaliland.org/dataset/somaliland-district-boundaries

This gives a source-backed route to 19 official polygons: use the published 19-district GeoJSON as the canonical source layer, then compare the supplied KML against it. Do not simply concatenate both files, because that would create duplicate district features.

## Estimation policy for the remaining three

Salahlay, Garadag, and Dhahar have no published polygons in the referenced open dataset. Their estimated polygons must be created only as a separate, clearly marked layer. The user's requested 90% is an accuracy target, not a measured result. No polygon may be labelled 90% accurate until independently compared with authoritative or field-verified boundaries.

For an estimate, retain:
- `boundary_status: "estimated"`
- `source_method` and the reference layers used
- `confidence_target: 0.9`
- `confidence_verified: false`
- `review_required: true`

## Preservation requirements

- Keep the current dashboard, live-results pipeline, and 22-district SVG map unchanged.
- Keep source geometry separate from estimated geometry.
- Use WGS84 / EPSG:4326 GeoJSON for map overlays and point-in-polygon.
- Preserve the original user KML as an immutable source asset when it is imported.
- Do not silently absorb Laasqoray into a different district.

## Machine-readable audit

See `data/gis/district-boundary-coverage.json`.
