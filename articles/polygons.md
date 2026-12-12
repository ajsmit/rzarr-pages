# Extract a polygon from NetCDF or Zarr

A survey area can follow a coastline or exclude the waters around an
island. A latitude and longitude range alone would include cells outside
the survey. With
[`zarr_extract()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_extract.md)
you can specify a polygon and retain the time, depth and other
dimensions of a measurement.

The example uses three-hourly heights from the [Global Ocean Waves
Reanalysis](https://doi.org/10.48670/moi-00022) retrieved through
AfrOCE. The teaching polygon has a right-angled recess in the
south-east. Its purpose is to exclude one of the six available centres.
It represents an example selection, without any legal or ecological
significance.

## Check the cells before calculating a summary

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`area`` ``<-`` `[`system.file`](https://rdrr.io/r/base/system.file.html)`(``"extdata"``, ``"region"``, ``"shelf.shp"``, package ``=`` ``"rzarr"``)`\
`file`` ``<-`` `[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"waves"``)`\
`window`` ``<-`` `[`list`](https://rdrr.io/r/base/list.html)`(``time ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"2020-02-15 00:00:00"``, ``"2020-02-15 21:00:00"``)``)`\
`x`` ``<-`` `[`zarr_extract`](https://ajsmit.github.io/rzarr-pages/reference/zarr_extract.md)`(``file``, ``"wave_height"``, ``area``, subset ``=`` ``window``)`\
[`dim`](https://rdrr.io/r/base/dim.html)`(``x``)`

    ## [1] 8 2 3

\
[`attr`](https://rdrr.io/r/base/attr.html)`(``x``, ``"units"``)`

    ## [1] "m"

\
[`attr`](https://rdrr.io/r/base/attr.html)`(``x``, ``"mask"``)`

    ##      lon
    ## lat     15   16    17
    ##   -32 TRUE TRUE  TRUE
    ##   -33 TRUE TRUE FALSE

\
`x``[``1``, , ``]`

    ##      lon
    ## lat     15   16   17
    ##   -32 2.35 2.31 2.34
    ##   -33 2.40 2.44   NA

The mask uses latitude for rows and longitude for columns. The centre at
33 degrees south and 17 degrees east is outside the region. The array
retains all eight sampling times on 15 February. Each slice has an `NA`
at the excluded position. Check the mask to distinguish that position
from a missing observation inside the polygon.

## Return a table from the same selection

\
`p`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(``file``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``, variables ``=`` ``"wave_height"``)`\
`z`` ``<-`` `[`zarr_extract`](https://ajsmit.github.io/rzarr-pages/reference/zarr_extract.md)`(``p``, ``"wave_height"``, ``area``, subset ``=`` ``window``)`\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`isTRUE`](https://rdrr.io/r/base/Logic.html)`(`[`all.equal`](https://rdrr.io/r/base/all.equal.html)`(``x``, ``z``)``)``)`\
`tab`` ``<-`` `[`zarr_extract`](https://ajsmit.github.io/rzarr-pages/reference/zarr_extract.md)`(``p``, ``"wave_height"``, ``area``, subset ``=`` ``window``, as ``=`` ``"data.frame"``)`\
[`head`](https://rdrr.io/r/utils/head.html)`(``tab``)`

    ##                  time lat lon wave_height
    ## 1 2020-02-15 00:00:00 -32  15        2.35
    ## 2 2020-02-15 03:00:00 -32  15        2.35
    ## 3 2020-02-15 06:00:00 -32  15        2.37
    ## 4 2020-02-15 09:00:00 -32  15        2.38
    ## 5 2020-02-15 12:00:00 -32  15        2.33
    ## 6 2020-02-15 15:00:00 -32  15        2.28

\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`nrow`](https://rdrr.io/r/base/nrow.html)`(``tab``)`` ``==`` ``40``)`\
[`aggregate`](https://rdrr.io/r/stats/aggregate.html)`(``wave_height`` ``~`` ``time``, ``tab``, ``mean``)`

    ##                  time wave_height
    ## 1 2020-02-15 00:00:00       2.368
    ## 2 2020-02-15 03:00:00       2.354
    ## 3 2020-02-15 06:00:00       2.362
    ## 4 2020-02-15 09:00:00       2.370
    ## 5 2020-02-15 12:00:00       2.324
    ## 6 2020-02-15 15:00:00       2.310
    ## 7 2020-02-15 18:00:00       2.290
    ## 8 2020-02-15 21:00:00       2.498

\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(``p``, recursive ``=`` ``TRUE``)`

Five centres at eight times give 40 rows. The last line calculates an
unweighted mean across the available centres at each time. A regional
area mean requires cell areas and the fraction of each cell inside the
polygon. A centre mask alone cannot provide those weights.

## Define the survey boundary

Keep the shapefile components together. Use the path to the `.shp` file,
including its directory. GDAL uses the projection in the `.prj` file to
transform the vertices to WGS84. The bundled example uses EPSG:3857. If
a projection file is missing, obtain the coordinate reference system
from the data provider. Use `assume_wgs84 = TRUE` only for verified
longitude and latitude coordinates in WGS84.

\
`survey`` ``<-`` `[`zarr_extract`](https://ajsmit.github.io/rzarr-pages/reference/zarr_extract.md)`(`\
`  ``"survey.zarr"``, ``"oxygen"``, ``"boundaries/survey.shp"``,`\
`  axes ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"latitude"``, ``"longitude"``)``,`\
`  subset ``=`` `[`list`](https://rdrr.io/r/base/list.html)`(``depth ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``0``, ``50``)``, time ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"2020-02-01"``, ``"2020-02-29"``)``)``,`\
`  as ``=`` ``"data.frame"`\
`)`

For a GeoPackage, specify `layer` to select a named layer. All polygon
features in the layer contribute to one mask. Overlapping features
include a centre once. Holes exclude their interiors, and a centre on a
polygon boundary is included. Small islands or narrow channels can fall
between sampled centres.

The spatial dimensions must have one-dimensional longitude and latitude
coordinates. Split a polygon at the antimeridian before extraction. For
distant polygons, separate calls can reduce memory use because each call
reads the enclosing rectangle. Use a shorter time interval when the
rectangle covers many cells.

## How much does each boundary cell contribute?

A small intersection with a survey area should contribute less to a
regional mean than an entire grid cell. The optional sf package lets us
calculate those intersection areas once for both the primary swell and
the wind sea. We can retain the original survey boundary.

\
`if`` ``(`[`requireNamespace`](https://rdrr.io/r/base/ns-load.html)`(``"sf"``, quietly ``=`` ``TRUE``)``)`` ``{`\
`  ``sea`` ``<-`` `[`zarr_open_many`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open_many.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"waves"``)``)`\
`  ``boundary`` ``<-`` `[`system.file`](https://rdrr.io/r/base/system.file.html)`(``"extdata"``, ``"region"``, ``"shelf.shp"``, package ``=`` ``"rzarr"``)`\
`  ``weights`` ``<-`` `[`zarr_region_weights`](https://ajsmit.github.io/rzarr-pages/reference/zarr_region_weights.md)`(``sea``$``wave_height``, ``boundary``, id ``=`` ``"name"``)`\
`  ``swell`` ``<-`` `[`zarr_zonal`](https://ajsmit.github.io/rzarr-pages/reference/zarr_region_weights.md)`(``sea``$``swell_height``, ``weights``)`\
`  ``local`` ``<-`` `[`zarr_zonal`](https://ajsmit.github.io/rzarr-pages/reference/zarr_region_weights.md)`(``sea``$``wind_wave_height``, ``weights``)`\
`  `[`head`](https://rdrr.io/r/utils/head.html)`(`[`data.frame`](https://rdrr.io/r/base/data.frame.html)`(``time ``=`` ``swell``$``time``, swell_m ``=`` ``swell``$``mean``,`\
`                  wind_sea_m ``=`` ``local``$``mean``, valid_km2 ``=`` ``swell``$``area_km2``)``)`\
`}`

    ##                  time  swell_m wind_sea_m valid_km2
    ## 1 2020-02-15 00:00:00 2.041038   1.064705  28686.95
    ## 2 2020-02-15 03:00:00 1.907277   1.269067  28686.95
    ## 3 2020-02-15 06:00:00 1.760376   1.361406  28686.95
    ## 4 2020-02-15 09:00:00 1.652814   1.391520  28686.95
    ## 5 2020-02-15 12:00:00 1.573391   1.235791  28686.95
    ## 6 2020-02-15 15:00:00 1.506829   1.377658  28686.95

The weights describe the survey area within the sampled grid. A coverage
of one means that every intersecting part of the grid contributed to the
mean. A region extending outside the grid would need a separate
comparison with its full area.
