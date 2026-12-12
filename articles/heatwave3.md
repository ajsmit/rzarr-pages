# From a daily Zarr cube to heatwave3

A daily sea-surface temperature record can support two heatwave3
workflows. To estimate a climatology and report complete events, supply
the temperature record and baseline dates to
[`zarr_detect()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_detect.md).
For daily classification with an existing climatology, read a spatial
subset into memory and pass the aligned arrays to
`detect_event_array3()`.

\
[`library`](https://rdrr.io/r/base/library.html)`(``rzarr``)`\
`ready`` ``<-`` `[`zarr_available`](https://ajsmit.github.io/rzarr-pages/reference/zarr_available.md)`(``netcdf ``=`` ``TRUE``)`\
`hw`` ``<-`` `[`requireNamespace`](https://rdrr.io/r/base/ns-load.html)`(``"heatwave3"``, quietly ``=`` ``TRUE``)`\
`arrays`` ``<-`` ``hw`` ``&&`` ``"detect_event_array3"`` `[`%in%`](https://rdrr.io/r/base/match.html)` `[`getNamespaceExports`](https://rdrr.io/r/base/ns-reflect.html)`(``"heatwave3"``)`\
`store`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"sst-series"``)``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``)`\
[`range`](https://rdrr.io/r/base/range.html)`(`[`zarr_coords`](https://ajsmit.github.io/rzarr-pages/reference/zarr_coords.md)`(``store``, ``"sea_surface_temperature"``)``$``time``)`

    ## [1] "1991-01-01" "2021-12-31"

## Calculate a climatology and detect events

The [UK Met Office OSTIA analysis](https://doi.org/10.5067/GHOST-4RM02)
provides daily foundation sea-surface temperature. AfrOCE supplied a
complete series for a grid footprint centred on 33.025 degrees south and
16.975 degrees east. We use 1991 to 2020 for the climatology and retain
the subsequent year for comparison. The separate simulation `sst_grid`
in the package tests event detection across a chunk boundary.

\
`baseline`` ``<-`` `[`c`](https://rdrr.io/r/base/c.html)`(``"1991-01-01"``, ``"2020-12-31"``)`\
`files`` ``<-`` `[`zarr_detect`](https://ajsmit.github.io/rzarr-pages/reference/zarr_detect.md)`(``store``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``"example-events-"``)``, ``baseline``,`\
`                     daily ``=`` ``"also"``,`\
`                     category ``=`` ``TRUE``, n_threads ``=`` ``1L``, quiet ``=`` ``TRUE``)`\
[`names`](https://rdrr.io/r/base/names.html)`(``files``)`

    ## [1] "clim"   "events" "daily"

Longitude and latitude bounds limit the data copied to the temporary
NetCDF input. The conversion keeps the source latitude order and places
the dimensions in the order expected by the file interface. rzarr
applies the source fill mask, scale factor and offset to values read
through GDAL. Temperatures expressed in kelvin are converted to degrees
Celsius.

`block_cells` controls the number of temperature values copied at a
time. The uncompressed temperature variable uses eight bytes per
selected cell per day, plus file metadata and chunk padding. A small
block limits transfer memory. Select a smaller region or time interval
to reduce the temporary file size. Retain all dates required for the
baseline and the events. For repeated analyses of the same selection,
export once and pass the returned path to each heatwave3 call.

\
`input`` ``<-`` `[`zarr_to_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_to_netcdf.md)`(``store``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``fileext ``=`` ``".nc"``)``)`\
[`file.exists`](https://rdrr.io/r/base/files.html)`(``input``)`

    ## [1] TRUE

## Classify days in memory

Use the daily seasonal means and thresholds from the same heatwave3 run.
The daily product can store axes in a different order. Select the same
dates and check the coordinates before arranging the data in time,
latitude and longitude order.

\
`tile`` ``<-`` `[`zarr_read_temperature`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_temperature.md)`(``store``)`\
[`range`](https://rdrr.io/r/base/range.html)`(``tile``$``time``)`

    ## [1] "1991-01-01" "2021-12-31"

\
[`dim`](https://rdrr.io/r/base/dim.html)`(``tile``$``temp``)`

    ## [1] 11323     1     1

\
`cal`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(``files``[[``"daily"``]``]``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``, `[`c`](https://rdrr.io/r/base/c.html)`(``"seas"``, ``"thresh"``)``)`\
`aligned`` ``<-`` ``function``(``key``)`` ``{`\
`  ``x`` ``<-`` `[`zarr_read_variable`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)`(``cal``, ``key``)`\
`  `[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`all`](https://rdrr.io/r/base/all.html)`(``x``$``coords``$``time`` ``==`` ``tile``$``time``)``,`\
`            `[`isTRUE`](https://rdrr.io/r/base/Logic.html)`(`[`all.equal`](https://rdrr.io/r/base/all.equal.html)`(``x``$``coords``$``lon``, ``tile``$``lon``, tolerance ``=`` ``1e-6``)``)``,`\
`            `[`isTRUE`](https://rdrr.io/r/base/Logic.html)`(`[`all.equal`](https://rdrr.io/r/base/all.equal.html)`(``x``$``coords``$``lat``, ``tile``$``lat``, tolerance ``=`` ``1e-6``)``)``)`\
`  `[`aperm`](https://rdrr.io/r/base/aperm.html)`(``x``$``data``, `[`match`](https://rdrr.io/r/base/match.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``"time"``, ``"lat"``, ``"lon"``)``, ``x``$``dimensions``)``)`\
`}`\
`daily`` ``<-`` ``heatwave3``::`[`detect_event_array3`](https://robwschlegel.github.io/heatwave3/reference/detect_event_array3.html)`(``tile``$``temp``, ``aligned``(``"seas"``)``,`\
`                                        ``aligned``(``"thresh"``)``, outputs ``=`` ``"event"``,`\
`                                        n_threads ``=`` ``1L``)`\
[`head`](https://rdrr.io/r/utils/head.html)`(``tile``$``time``[``daily``[``, ``1``, ``1``]``]``)`

    ## [1] "1991-04-28" "1991-04-29" "1991-04-30" "1991-05-01" "1991-05-02"
    ## [6] "1992-01-31"

\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(``cal``, recursive ``=`` ``TRUE``)`

An event may span the boundary between two time blocks. For complete
event durations and cumulative intensities, process the full time series
for each spatial tile. Independent calls on successive time blocks can
split or truncate an event. The file-based workflow delegates all event
definitions and output conventions to the installed heatwave3 version.

## Suggested changes to heatwave3

**Accept a spatial tile directly in the full detector.** The daily array
interface already accepts time-first arrays. A corresponding
full-analysis function could accept a temperature array, dates,
longitude, latitude and baseline dates, then call the existing
climatology and event routines. rzarr could supply each tile from Zarr.
This would remove the temporary NetCDF input and allow full event
metrics to use the same method as file-based detection.

**Match climatology to dates and grid coordinates in one public
function.** The current daily array interface requires seasonal means
and thresholds that have already been matched to each day. A heatwave3
helper could apply the package’s leap-day convention and check both
spatial axes before returning the aligned arrays. Equal array dimensions
alone cannot detect a reversed latitude axis.

**Test both input routes against the same encoded temperatures.**
Include a leap day, a missing coastal cell, descending latitude and an
event spanning two storage chunks. Compare event dates and categories
exactly. Check seasonal means, thresholds and intensities at the
detector’s configured precision. Record the detector version beside the
results so users can distinguish changes in event definitions from
differences in storage format.
