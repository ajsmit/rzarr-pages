# From a daily Zarr cube to heatwave3

Which marine heatwaves affected a coastal site in 2021? We need the
preceding decades of observations to estimate the usual temperature for
each day of the year. rzarr reads these histories from Zarr in spatial
blocks. The optional heatwave3 package calculates the climatology and
identifies the events, including cold spells.

For a table of events use
[`zarr_heatwaves()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_heatwaves.md)
with a heatwave3 build that exports `detect_array3()`. For a reusable
NetCDF climatology and daily fields use
[`zarr_detect()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_detect.md).
The file route also works with heatwave3 1.6.5. All general array
operations in rzarr work without heatwave3.

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`ready`` ``<-`` `[`zarr_available`](https://ajsmit.github.io/rzarr-pages/reference/zarr_available.md)`(``netcdf ``=`` ``TRUE``)`\
`hw`` ``<-`` `[`requireNamespace`](https://rdrr.io/r/base/ns-load.html)`(``"heatwave3"``, quietly ``=`` ``TRUE``)`\
`direct`` ``<-`` ``hw`` ``&&`` ``"detect_array3"`` `[`%in%`](https://rdrr.io/r/base/match.html)` `[`getNamespaceExports`](https://rdrr.io/r/base/ns-reflect.html)`(``"heatwave3"``)`\
`arrays`` ``<-`` ``hw`` ``&&`` ``"detect_event_array3"`` `[`%in%`](https://rdrr.io/r/base/match.html)` `[`getNamespaceExports`](https://rdrr.io/r/base/ns-reflect.html)`(``"heatwave3"``)`\
`store`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"sst-series"``)``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``)`\
[`range`](https://rdrr.io/r/base/range.html)`(`[`zarr_coords`](https://ajsmit.github.io/rzarr-pages/reference/zarr_coords.md)`(``store``, ``"sea_surface_temperature"``)``$``time``)`

    ## [1] "1991-01-01" "2021-12-31"

## Obtain the event table in memory

Keep all reference years during detection. Filtering the table
afterwards retains events that began in December and continued into
January. Both entry points below use the same heatwave3 calculation.
Neither requires an intermediate NetCDF file.

\
`period`` ``<-`` `[`c`](https://rdrr.io/r/base/c.html)`(``"1991-01-01"``, ``"2020-12-31"``)`\
`events`` ``<-`` `[`zarr_heatwaves`](https://ajsmit.github.io/rzarr-pages/reference/zarr_heatwaves.md)`(``store``, ``period``, workers ``=`` ``2``)`\
[`subset`](https://rdrr.io/r/base/subset.html)`(``events``, ``date_end`` ``>=`` `[`as.Date`](https://rdrr.io/r/base/as.Date.html)`(``"2021-01-01"``)``,`\
`       select ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``date_start``, ``date_peak``, ``duration``, ``intensity_max``)``)`

    ##    date_start  date_peak duration intensity_max
    ## 72 2021-02-14 2021-02-19       11        3.3250
    ## 73 2021-04-12 2021-04-19       23        2.6157
    ## 74 2021-06-13 2021-06-16        6        2.0741
    ## 75 2021-10-12 2021-10-15        7        2.4859
    ## 76 2021-10-22 2021-10-30       24        1.7964

If you work primarily in heatwave3, a version with `detect_zarr3()` can
read the same store through rzarr.

\
`from_heatwave3`` ``<-`` ``heatwave3``::`[`detect_zarr3`](https://robwschlegel.github.io/heatwave3/reference/detect_zarr3.html)`(``store``, ``period``, n_threads ``=`` ``2``)`\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`identical`](https://rdrr.io/r/base/identical.html)`(``events``, ``from_heatwave3``)``)`

## Calculate a climatology and detect events

The [UK Met Office OSTIA analysis](https://doi.org/10.5067/GHOST-4RM02)
provides daily foundation sea-surface temperature. We obtained a
complete series from AfrOCE for a grid cell centred on 33.025 degrees
south and 16.975 degrees east. We use 1991 to 2020 for the climatology
and retain the subsequent year for comparison. The separate simulation
`sst_grid` in the package tests event detection across a chunk boundary.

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
`threshold`` ``<-`` ``aligned``(``"thresh"``)``[``, ``1``, ``1``]`\
`season`` ``<-`` ``aligned``(``"seas"``)``[``, ``1``, ``1``]`\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(``cal``, recursive ``=`` ``TRUE``)`

## When did heatwave days occur in 2021?

The seasonal threshold varies through the year. A temperature above the
seasonal mean can still fall below the heatwave threshold. A day above
the threshold can also belong to a warm spell that is too short to
qualify as an event. Conversely, a brief interval below the threshold
can fall within an event when heatwave3 joins warm spells.

\
`year`` ``<-`` `[`which`](https://rdrr.io/r/base/which.html)`(`[`format`](https://rdrr.io/r/base/format.html)`(``tile``$``time``, ``"%Y"``)`` ``==`` ``"2021"``)`\
`date`` ``<-`` ``tile``$``time``[``year``]`\
`temp`` ``<-`` ``tile``$``temp``[``year``, ``1``, ``1``]`\
`flag`` ``<-`` `[`as.logical`](https://rdrr.io/r/base/logical.html)`(``daily``[``year``, ``1``, ``1``]``)`\
`curves`` ``<-`` `[`cbind`](https://rdrr.io/r/base/cbind.html)`(``temp``, ``season``[``year``]``, ``threshold``[``year``]``)`\
`old`` ``<-`` `[`par`](https://rdrr.io/r/graphics/par.html)`(``mar ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``4``, ``4``, ``1``, ``1``)``, mgp ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``2.4``, ``0.6``, ``0``)``)`\
`colours`` ``<-`` `[`c`](https://rdrr.io/r/base/c.html)`(``"#144561"``, ``"#318679"``, ``"#BA5222"``)`\
[`plot`](https://rdrr.io/r/graphics/plot.default.html)`(``date``, ``temp``, type ``=`` ``"l"``, col ``=`` ``colours``[``1``]``, ylim ``=`` `[`range`](https://rdrr.io/r/base/range.html)`(``curves``)``,`\
`     xlab ``=`` ``"Month in 2021"``, ylab ``=`` ``"Temperature (degrees Celsius)"``)`\
[`lines`](https://rdrr.io/r/graphics/lines.html)`(``date``, ``season``[``year``]``, col ``=`` ``colours``[``2``]``, lwd ``=`` ``2``)`\
[`lines`](https://rdrr.io/r/graphics/lines.html)`(``date``, ``threshold``[``year``]``, col ``=`` ``colours``[``3``]``, lty ``=`` ``2``, lwd ``=`` ``2``)`\
[`points`](https://rdrr.io/r/graphics/points.html)`(``date``[``flag``]``, ``temp``[``flag``]``, pch ``=`` ``16``, cex ``=`` ``0.7``, col ``=`` ``"#982147"``)`\
[`legend`](https://rdrr.io/r/graphics/legend.html)`(``"topright"``, `[`c`](https://rdrr.io/r/base/c.html)`(``"Daily"``, ``"Seasonal"``, ``"Threshold"``, ``"Event day"``)``,`\
`       col ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``colours``, ``"#982147"``)``, lty ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``1``, ``1``, ``2``, ``NA``)``, ncol ``=`` ``2``,`\
`       pch ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``NA``, ``NA``, ``NA``, ``16``)``, cex ``=`` ``0.75``, bg ``=`` ``"white"``)`

![Daily OSTIA foundation temperature at 33.025 degrees south and 16.975
degrees east in 2021. Lines show the temperature, seasonal mean and
threshold. Points indicate days classified by
heatwave3.](heatwave3_files/figure-html/event-curve-1.png)

Daily OSTIA foundation temperature at 33.025 degrees south and 16.975
degrees east in 2021. Lines show the temperature, seasonal mean and
threshold. Points indicate days classified by heatwave3.

\
[`par`](https://rdrr.io/r/graphics/par.html)`(``old``)`

\
`counts`` ``<-`` `[`data.frame`](https://rdrr.io/r/base/data.frame.html)`(``Quarter ``=`` `[`paste0`](https://rdrr.io/r/base/paste.html)`(``"Q"``, ``(`[`as.integer`](https://rdrr.io/r/base/integer.html)`(`[`format`](https://rdrr.io/r/base/format.html)`(``date``, ``"%m"``)``)`` ``-`` ``1``)`` `[`%/%`](https://rdrr.io/r/base/Arithmetic.html)` ``3`` ``+`` ``1``)``,`\
`                     Above ``=`` ``temp`` ``>`` ``threshold``[``year``]``, Event ``=`` ``flag``)`\
`knitr``::`[`kable`](https://rdrr.io/pkg/knitr/man/kable.html)`(`[`aggregate`](https://rdrr.io/r/stats/aggregate.html)`(`[`cbind`](https://rdrr.io/r/base/cbind.html)`(``Above``, ``Event``)`` ``~`` ``Quarter``, ``counts``, ``sum``)``,`\
`             caption ``=`` ``"Days above the threshold and days in heatwave events by calendar quarter in 2021."``)`

| Quarter | Above | Event |
|:--------|------:|------:|
| Q1      |    14 |    11 |
| Q2      |    28 |    29 |
| Q3      |     0 |     0 |
| Q4      |    35 |    31 |

Days above the threshold and days in heatwave events by calendar quarter
in 2021. {.table}

The calculation uses the entire record before selecting 2021. The first
quarter can therefore include days from an event that began in December.

An event may span the boundary between two time blocks. For complete
event durations and cumulative intensities, process the full time series
for each spatial tile. Independent calls on successive time blocks can
split or truncate an event. The file-based workflow delegates all event
definitions and output conventions to the installed heatwave3 version.

## Reproduce an analysis

Record the installed heatwave3 version with the reference dates and the
detection settings. When comparing daily results, check the dates,
spatial coordinates and their order before comparing thresholds. A
reversed latitude axis can leave the array dimensions unchanged.

\
[`sapply`](https://rdrr.io/r/base/lapply.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``"rzarr"``, ``"heatwave3"``)``, ``function``(``pkg``)`` `[`as.character`](https://rdrr.io/r/base/character.html)`(`[`packageVersion`](https://rdrr.io/r/utils/packageDescription.html)`(``pkg``)``)``)`

    ##        rzarr    heatwave3 
    ##      "3.1.2" "1.6.5.9000"
