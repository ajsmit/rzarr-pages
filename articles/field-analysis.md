# From storm peaks to regional summaries

## Where did the highest waves occur?

The largest wave height recorded at a site and its average over a day
answer different questions. To compare exposed locations we retain the
highest three-hourly significant wave height on each day. The WAVERYS
reanalysis from AfrOCE covers six locations off western South Africa
from 15 February to 16 March 2020.

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`p`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"waves"``)``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``)`\
`peaks`` ``<-`` `[`zarr_reduce`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)`(``p``, ``"wave_height"``, ``"time"``, ``"max"``, by ``=`` ``"day"``)`\
`counts`` ``<-`` `[`zarr_reduce`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)`(``p``, ``"wave_height"``, ``"time"``, ``"count"``, by ``=`` ``"day"``)`\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`all`](https://rdrr.io/r/base/all.html)`(``counts``$``data`` ``==`` ``8``)``)`\
`records`` ``<-`` `[`as.data.frame`](https://rdrr.io/r/base/as.data.frame.html)`(``peaks``)`\
`sites`` ``<-`` `[`split`](https://rdrr.io/r/base/split.html)`(``records``, `[`list`](https://rdrr.io/r/base/list.html)`(``records``$``lat``, ``records``$``lon``)``)`\
`largest`` ``<-`` `[`do.call`](https://rdrr.io/r/base/do.call.html)`(``rbind``, `[`lapply`](https://rdrr.io/r/base/lapply.html)`(``sites``, ``function``(``x``)`` ``{`\
`  ``x``[`[`which.max`](https://rdrr.io/r/base/which.min.html)`(``x``$``wave_height_max``)``, ``]`\
`}``)``)`\
`largest`` ``<-`` ``largest``[`[`order`](https://rdrr.io/r/base/order.html)`(``-``largest``$``wave_height_max``)``, ``]`\
`knitr``::`[`kable`](https://rdrr.io/pkg/knitr/man/kable.html)`(``largest``, digits ``=`` ``2``, row.names ``=`` ``FALSE``,`\
`             caption ``=`` ``"Date, latitude, longitude and maximum significant wave height (m) at each location."``)`

| time       | lat | lon | wave_height_max |
|:-----------|----:|----:|----------------:|
| 2020-02-29 | -33 |  15 |            5.41 |
| 2020-02-29 | -33 |  16 |            4.60 |
| 2020-03-16 | -32 |  15 |            4.58 |
| 2020-03-16 | -32 |  16 |            4.19 |
| 2020-02-27 | -33 |  17 |            4.05 |
| 2020-02-27 | -32 |  17 |            3.82 |

Date, latitude, longitude and maximum significant wave height (m) at
each location. {.table}

The highest sampled value was 5.41 m at 33 degrees south and 15 degrees
east. The maximum refers to the modelled significant wave height.
Individual waves can exceed that height, and peaks between sampling
times can go unrecorded.

\
`old`` ``<-`` `[`par`](https://rdrr.io/r/graphics/par.html)`(``mar ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``4``, ``4``, ``1``, ``1``)``)`\
`colours`` ``<-`` `[`c`](https://rdrr.io/r/base/c.html)`(``"#126D72"``, ``"#B64E29"``, ``"#554995"``)`\
`south`` ``<-`` `[`match`](https://rdrr.io/r/base/match.html)`(``-``33``, ``peaks``$``coords``$``lat``)`\
`series`` ``<-`` ``peaks``$``data``[``, ``south``, ``]`\
[`plot`](https://rdrr.io/r/graphics/plot.default.html)`(``peaks``$``coords``$``time``, ``series``[``, ``1``]``, type ``=`` ``"n"``, ylim ``=`` `[`range`](https://rdrr.io/r/base/range.html)`(``series``)``,`\
`     xlab ``=`` ``"Date in 2020"``, ylab ``=`` ``"Significant wave height (m)"``)`\
[`matlines`](https://rdrr.io/r/graphics/matplot.html)`(`[`as.numeric`](https://rdrr.io/r/base/numeric.html)`(``peaks``$``coords``$``time``)``, ``series``, lty ``=`` ``1``, col ``=`` ``colours``, lwd ``=`` ``2``)`\
[`legend`](https://rdrr.io/r/graphics/legend.html)`(``"topleft"``, `[`paste`](https://rdrr.io/r/base/paste.html)`(``peaks``$``coords``$``lon``, ``"E"``)``, col ``=`` ``colours``,`\
`       lty ``=`` ``1``, lwd ``=`` ``2``, bty ``=`` ``"n"``, ncol ``=`` ``3``, cex ``=`` ``0.8``)`

![Daily maxima of three-hourly significant wave height along 33 degrees
south. The lines correspond to the three sampled
longitudes.](field-analysis_files/figure-html/timing-1.png)

Daily maxima of three-hourly significant wave height along 33 degrees
south. The lines correspond to the three sampled longitudes.

\
[`par`](https://rdrr.io/r/graphics/par.html)`(``old``)`\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(``p``, recursive ``=`` ``TRUE``)`

## Measure time and memory against the previous release

The benchmarks use 46,379,008 daily OSTIA temperatures from 1991 through
2021, between 37 and 33.8 degrees south and 14 and 17.2 degrees east.
Each Zstandard chunk contains 11,323 dates for eight by eight cells. All
measurements are finite. The performance guide describes the source. The
public examples are smaller and work offline.

The scripts start a fresh process for each method. They discard one
preliminary round and rotate the order for five measured rounds. Except
for the in-memory regridding comparison, operation times include opening
and reading the data. Peak resident memory includes the runtime,
packages and working arrays. Library loading and writing the comparison
output fall outside the timer. The measured machine was an Apple M5 Max
with 64 GB of memory running macOS 27.3, R 4.6.2, GDAL 3.12.3,
Zarr-Python 3.4.2 and NumPy 2.5.5. Comparisons use the same local files
with a warm operating system cache.

### A maximum for every cell in 1.4.0

[`zarr_apply()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_apply.md)
sends complete series to an R function. With
[`zarr_reduce()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)
the compiled code retains the largest value seen so far at each
location. Python takes the maximum along the time axis for each eight by
eight tile. All 4,096 maxima agreed exactly.

| method            |    ms |   MiB |
|:------------------|------:|------:|
| 1.3.0 zarr_apply  | 316.0 | 172.7 |
| 1.4.0 zarr_reduce | 214.0 | 102.5 |
| Python NumPy max  | 161.4 |  53.6 |

Median elapsed time (ms) and peak resident memory (MiB). {.table}

The compiled reduction reduced both costs relative to the previous R
implementation. NumPy used less time and memory on this particular grid.
The relative costs depend on the statistic and the shape of the chunks.

## Repeat the comparisons

Use `inst/benchmarks/prepare.R` to prepare `maps.nc` from the daily
archive, then create the store in a new directory.

\
[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(``"maps.nc"``, ``"series.zarr"``,`\
`                 chunks ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``time ``=`` ``11323``, lat ``=`` ``8``, lon ``=`` ``8``)``)`

The installed folder `system.file("benchmarks", package = "rzarr")`
contains the scripts and raw measurements. From that folder run
`python releases.py 1.4.0 /path/series.zarr /path/old-library /path/new-library`
on macOS. Each library directory must contain the corresponding
installed version of rzarr. The script compares every returned value
before reporting each run. Timings describe these workloads and
hardware. For a different archive, repeat the comparison with
representative selections.

## How often did significant wave height exceed 3 m?

A maximum gives little information about the persistence of high seas.
Here the criterion is a significant wave height above 3 m. The choice
illustrates a fixed threshold for comparison across the six locations. A
vessel-specific assessment would require operating limits and wave
periods as well as heights.

\
`p`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"waves"``)``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``)`\
`height`` ``<-`` `[`zarr_lazy`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``p``, ``"wave_height"``)`\
`rough`` ``<-`` `[`zarr_reduce`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)`(``height`` ``>`` ``3``, along ``=`` ``"time"``, statistic ``=`` ``"sum"``,`\
`                     na.rm ``=`` ``TRUE``)`\
`observed`` ``<-`` `[`zarr_reduce`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)`(``height``, along ``=`` ``"time"``, statistic ``=`` ``"count"``)`\
`tab`` ``<-`` `[`zarr_as_data_frame`](https://ajsmit.github.io/rzarr-pages/reference/zarr_as_array.md)`(`[`list`](https://rdrr.io/r/base/list.html)`(``Above ``=`` ``rough``, Available ``=`` ``observed``)``)`\
`tab``$``Percent`` ``<-`` ``100`` ``*`` ``tab``$``Above`` ``/`` ``tab``$``Available`\
`knitr``::`[`kable`](https://rdrr.io/pkg/knitr/man/kable.html)`(``tab``, digits ``=`` ``1``,`\
`             caption ``=`` ``"Three-hourly WAVERYS estimates above 3 m and the percentage of available estimates at each location."``)`

| lat | lon | Above | Available | Percent |
|----:|----:|------:|----------:|--------:|
| -32 |  15 |    78 |       248 |    31.5 |
| -33 |  15 |    96 |       248 |    38.7 |
| -32 |  16 |    62 |       248 |    25.0 |
| -33 |  16 |    84 |       248 |    33.9 |
| -32 |  17 |    44 |       248 |    17.7 |
| -33 |  17 |    62 |       248 |    25.0 |

Three-hourly WAVERYS estimates above 3 m and the percentage of available
estimates at each location. {.table}

Each row represents a grid cell. Adjacent three-hourly measurements may
belong to the same storm, so the proportion of high seas differs from
the frequency of storms.

A comparison returns one or zero for each valid measurement. To keep the
original heights above a lower bound, mask the smaller values. The
filter includes its lower bound, whereas `height > 3` excludes 3 m.

\
`high`` ``<-`` `[`zarr_filter`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``height``, lower ``=`` ``3``)`\
`conditions`` ``<-`` `[`zarr_collect`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``high``, subset ``=`` `[`list`](https://rdrr.io/r/base/list.html)`(``lon ``=`` ``15``, lat ``=`` ``-``33``)``)`\
[`head`](https://rdrr.io/r/utils/head.html)`(`[`na.omit`](https://rdrr.io/r/stats/na.fail.html)`(`[`as.data.frame`](https://rdrr.io/r/base/as.data.frame.html)`(``conditions``)``)``)`

    ##                   time lat lon wave_height
    ## 27 2020-02-18 06:00:00 -33  15        3.06
    ## 28 2020-02-18 09:00:00 -33  15        3.04
    ## 29 2020-02-18 12:00:00 -33  15        3.07
    ## 30 2020-02-18 15:00:00 -33  15        3.33
    ## 31 2020-02-18 18:00:00 -33  15        3.78
    ## 32 2020-02-18 21:00:00 -33  15        3.59

\
`centimetres`` ``<-`` `[`zarr_compute`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``height`` ``*`` ``100``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``, units ``=`` ``"cm"``)`\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``p``, ``centimetres``)``, recursive ``=`` ``TRUE``)`

### Days above a fixed temperature in 1.5.0

For the larger OSTIA field we counted days above 20 degrees Celsius at
each cell. This fixed threshold describes thermal exposure. Marine
heatwave identification instead requires a seasonal threshold and a
duration criterion. NumPy processed one spatial tile at a time. R used a
function per series in the earlier version and evaluated the comparison
while summing the indicators in the new version.

| method            |    ms |   MiB |
|:------------------|------:|------:|
| 1.4.0 zarr_apply  | 389.0 | 185.3 |
| 1.5.0 delayed sum | 249.0 | 102.5 |
| Python NumPy sum  | 181.2 |  53.7 |

Median elapsed time (ms) and peak resident memory (MiB). {.table}

All three methods returned identical counts at all 4,096 locations.
Evaluating the comparison during the reduction avoided allocating a
second array of indicators. The Python loop still used less memory and
finished sooner on this grid.

## Do the longest marine heatwaves also have the highest intensities?

A protracted event can have moderate temperatures throughout. A shorter
event can reach a high peak. To compare both properties, use the
complete daily record for the OSTIA grid cell centred at 33.025 degrees
south and 16.975 degrees east. The reference period is 1991 to 2020. We
retain events throughout 1991 to 2021, including the reference period.

The following analysis requires heatwave3 with `detect_array3()`. rzarr
reads the daily series and heatwave3 estimates the seasonal threshold
and identifies the events.

\
`p`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"sst-series"``)``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``)`\
`period`` ``<-`` `[`c`](https://rdrr.io/r/base/c.html)`(``"1991-01-01"``, ``"2020-12-31"``)`\
`events`` ``<-`` `[`zarr_heatwaves`](https://ajsmit.github.io/rzarr-pages/reference/zarr_heatwaves.md)`(``p``, ``period``)`\
`cold`` ``<-`` `[`zarr_heatwaves`](https://ajsmit.github.io/rzarr-pages/reference/zarr_heatwaves.md)`(``p``, ``period``, cold ``=`` ``TRUE``)`\
`columns`` ``<-`` `[`c`](https://rdrr.io/r/base/c.html)`(``"date_start"``, ``"date_end"``, ``"duration"``, ``"intensity_max"``,`\
`             ``"intensity_cumulative"``)`\
`longest`` ``<-`` ``events``[`[`order`](https://rdrr.io/r/base/order.html)`(``-``events``$``duration``)``, ``columns``]`\
`knitr``::`[`kable`](https://rdrr.io/pkg/knitr/man/kable.html)`(`[`head`](https://rdrr.io/r/utils/head.html)`(``longest``)``, row.names ``=`` ``FALSE``, digits ``=`` ``2``,`\
`             caption ``=`` ``"Six longest heatwaves. Duration is in days, peak intensity in degrees Celsius and cumulative intensity in degree days."``)`

| date_start | date_end   | duration | intensity_max | intensity_cumulative |
|:-----------|:-----------|---------:|--------------:|---------------------:|
| 2020-05-16 | 2020-07-17 |       63 |          3.61 |               134.48 |
| 2019-09-30 | 2019-11-13 |       45 |          1.75 |                57.33 |
| 2004-11-08 | 2004-12-18 |       41 |          3.57 |                84.34 |
| 2003-02-25 | 2003-03-22 |       26 |          3.55 |                70.37 |
| 1992-03-31 | 1992-04-23 |       24 |          2.62 |                48.35 |
| 2021-10-22 | 2021-11-14 |       24 |          1.80 |                31.71 |

Six longest heatwaves. Duration is in days, peak intensity in degrees
Celsius and cumulative intensity in degree days. {.table}

\
`old`` ``<-`` `[`par`](https://rdrr.io/r/graphics/par.html)`(``mar ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``4``, ``4``, ``1``, ``1``)``, mgp ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``2.3``, ``0.7``, ``0``)``)`\
`all_events`` ``<-`` `[`rbind`](https://rdrr.io/r/base/cbind.html)`(``events``, ``cold``)`\
`colour`` ``<-`` `[`c`](https://rdrr.io/r/base/c.html)`(``"#B25026"``, ``"#076779"``)`\
[`plot`](https://rdrr.io/r/graphics/plot.default.html)`(``all_events``$``duration``, `[`abs`](https://rdrr.io/r/base/MathFun.html)`(``all_events``$``intensity_max``)``, pch ``=`` ``16``,`\
`     col ``=`` `[`rep`](https://rdrr.io/r/base/rep.html)`(``colour``, `[`c`](https://rdrr.io/r/base/c.html)`(`[`nrow`](https://rdrr.io/r/base/nrow.html)`(``events``)``, `[`nrow`](https://rdrr.io/r/base/nrow.html)`(``cold``)``)``)``, xlab ``=`` ``"Duration (days)"``,`\
`     ylab ``=`` ``"Peak magnitude (degrees Celsius)"``)`\
[`legend`](https://rdrr.io/r/graphics/legend.html)`(``"topright"``, `[`c`](https://rdrr.io/r/base/c.html)`(``"Heatwaves"``, ``"Cold spells"``)``, pch ``=`` ``16``, col ``=`` ``colour``,`\
`       bty ``=`` ``"n"``, cex ``=`` ``0.8``)`

![Duration and maximum departure from the seasonal mean in 1991 to 2021.
Each point represents one event. For cold spells the vertical axis shows
the magnitude of cooling.](field-analysis_files/figure-html/peaks-1.png)

Duration and maximum departure from the seasonal mean in 1991 to 2021.
Each point represents one event. For cold spells the vertical axis shows
the magnitude of cooling.

\
[`par`](https://rdrr.io/r/graphics/par.html)`(``old``)`

The longest heatwave began on 2020-05-16 and lasted 63 days. The highest
peak occurred on 1992-02-14. The record includes 76 heatwaves and 73
cold spells.

Magnitude and duration describe different aspects of exposure. Events
that cross New Year remain intact because heatwave3 uses the full
record.

### Direct event detection in 1.6.0

The larger timing comparison used the south-western four by four cells
of the benchmark region over all 11,323 days. Both R runs computed the
climatology and detected events with categories. The previous approach
exported a temporary NetCDF input, ran heatwave3 1.6.4 and read event
dates from the output file. Version 1.6.0 returned a table directly from
Zarr using an adapted copy of the heatwave3 routines. These historical
timings predate the call to the installed heatwave3 package.

| method               |   ms |   MiB |
|:---------------------|-----:|------:|
| 1.5.0 zarr_detect    | 61.0 | 140.2 |
| 1.6.0 zarr_heatwaves | 43.0 | 114.3 |
| Python NumPy dates   | 79.4 |  54.0 |

Median elapsed time (ms) and peak resident memory (MiB). {.table}

The independent Python script used the same leap-day convention, 11-day
sampling window, 31-day smoothing and event rules. It calculated start
and end dates only. All event boundaries agreed. The file route also
writes a climatology and a more extensive set of event metrics. Use the
timing comparison when the desired result is an event table. For the
original NetCDF products, retain
[`zarr_detect()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_detect.md).

### Area means over five years in 1.7.0

How much time does it take to change grid spacing once the maps are in
memory? We averaged 1,826 daily OSTIA maps from 1991 to 1995 from 0.05
to 0.2 degrees. Each target cell covers 16 original cells. NumPy used
the regular spacing to reshape the array and weight rows by the cosine
of latitude. The R calculation used the overlap between cell boundaries.

| method              |    ms |   MiB |
|:--------------------|------:|------:|
| 1.6.0 separate axes | 103.9 | 359.6 |
| 1.7.0 four workers  |   2.2 | 169.3 |
| Python NumPy einsum |   8.0 | 192.0 |

Median elapsed time (ms) and peak resident memory (MiB). {.table}

Earlier R code copied intermediate arrays between axes. The C++ code
uses four workers here to calculate disjoint sets of output cells in one
pass. NumPy used one thread. All 467,456 area means agreed within one
billionth of a degree Celsius. Peak memory includes loading the input in
both languages. The timer excludes loading, so the time difference
applies to regridding alone. See the seasonal maps guide for the effect
of grid spacing on local temperature contrasts.

### Annual statistics in 2.0.0

Calculating all six statistics separately requires six passes over the
daily archive. For each calendar year and grid cell we calculated the
mean, sum, minimum, maximum, sample standard deviation and count.
Temperature sums serve here to check the arithmetic. For comparing years
of different lengths use the means and inspect the counts.

| method                      |     ms |   MiB |
|:----------------------------|-------:|------:|
| 1.7.0 six passes            | 1479.5 | 143.0 |
| 2.0.0 one pass, two workers |  207.5 | 125.4 |
| Python NumPy by tile        |  284.9 |  70.8 |

Median elapsed time (ms) and peak resident memory (MiB). {.table}

The two R workers process separate spatial tiles. Each has a GDAL handle
and a block buffer. The Python calculation loads each tile once, groups
dates by year and reuses the mean in the standard deviation calculation.
Both R methods and Python agreed within one billionth in the stored
units for all 761,856 results. This historical comparison used two R
workers and one NumPy loop. It cannot distinguish the effect of worker
count from the implementation. The website includes a comparison with
matched worker counts and a second region with missing coastal
measurements.

For a daily wind and wave analysis with these summaries, see
[`vignette("wind-and-waves", package = "rzarr")`](https://ajsmit.github.io/rzarr-pages/articles/wind-and-waves.md).

## How unusual was each month in 2021?

The OSTIA record at a single location includes the 30 years from 1991 to
2020 and a further year for comparison. Compare each day in 2021 with
the long-term mean for its month. Averaging the departures within each
month gives the difference between the 2021 monthly mean and the
baseline mean of all daily values for that calendar month.

\
`archive`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"sst-series"``)``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``)`\
`series`` ``<-`` `[`zarr_dataset`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``archive``)``$``sea_surface_temperature`\
`reference`` ``<-`` `[`zarr_climatology`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md)`(`\
`  ``series``, by ``=`` ``"month"``,`\
`  baseline ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"1991-01-01"``, ``"2020-12-31"``)`\
`)`\
`departure`` ``<-`` `[`zarr_anomaly`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md)`(``series``, ``reference``)`\
`year`` ``<-`` `[`zarr_sel`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``departure``, time ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"2021-01-01"``, ``"2021-12-31"``)``)`\
[`as.data.frame`](https://rdrr.io/r/base/as.data.frame.html)`(`[`zarr_resample`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md)`(``year``, by ``=`` ``"month"``)``)`

    ##          time     lat    lon sea_surface_temperature_mean
    ## 1  2021-01-01 -33.025 16.975                   0.09319355
    ## 2  2021-02-01 -33.025 16.975                   1.73947271
    ## 3  2021-03-01 -33.025 16.975                  -0.37520430
    ## 4  2021-04-01 -33.025 16.975                   1.63718889
    ## 5  2021-05-01 -33.025 16.975                   0.30388172
    ## 6  2021-06-01 -33.025 16.975                   0.82995556
    ## 7  2021-07-01 -33.025 16.975                   0.20917204
    ## 8  2021-08-01 -33.025 16.975                   0.01465591
    ## 9  2021-09-01 -33.025 16.975                  -0.52548889
    ## 10 2021-10-01 -33.025 16.975                   0.78050538
    ## 11 2021-11-01 -33.025 16.975                   0.41638889
    ## 12 2021-12-01 -33.025 16.975                  -1.13002151

\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(``archive``, recursive ``=`` ``TRUE``)`

A positive departure indicates warmer conditions than the reference
mean. A monthly mean can obscure short warm intervals. For an analysis
of individual events, use the [marine heatwave
guide](https://ajsmit.github.io/rzarr-pages/articles/heatwave3.md).

## Has the local temperature changed over the full record?

We can estimate a linear rate of change for the same OSTIA series from
1991 through 2021. Removing the monthly cycle first allows us to compare
the fitted trend with the variability among annual anomalies.

\
`daily`` ``<-`` `[`zarr_open_many`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open_many.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"sst-series"``)``)`\
`anomaly`` ``<-`` `[`zarr_anomaly`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md)`(``daily``$``sea_surface_temperature``)`\
`fit`` ``<-`` `[`zarr_trend`](https://ajsmit.github.io/rzarr-pages/reference/zarr_trend.md)`(``anomaly``, per ``=`` ``"decade"``)`\
`annual`` ``<-`` `[`zarr_resample`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md)`(``anomaly``, by ``=`` ``"year"``)`\
`date`` ``<-`` ``annual``$``coords``$``time`\
[`plot`](https://rdrr.io/r/graphics/plot.default.html)`(``date`` ``+`` ``182``, `[`c`](https://rdrr.io/r/base/c.html)`(``annual``$``data``)``, type ``=`` ``"b"``, pch ``=`` ``16``, col ``=`` ``"#006D71"``,`\
`     xlab ``=`` ``"Year"``, ylab ``=`` ``"SST anomaly (degrees Celsius)"``)`\
`elapsed`` ``<-`` `[`as.numeric`](https://rdrr.io/r/base/numeric.html)`(``date`` ``-`` ``date``[``1``]``)`` ``/`` ``3652.425`\
[`lines`](https://rdrr.io/r/graphics/lines.html)`(``date``, `[`c`](https://rdrr.io/r/base/c.html)`(``fit``$``intercept``$``data``)`` ``+`` ``elapsed`` ``*`` `[`c`](https://rdrr.io/r/base/c.html)`(``fit``$``slope``$``data``)``,`\
`      col ``=`` ``"#A44116"``, lwd ``=`` ``2``)`

![Annual mean temperature departures and a fitted linear trend from the
daily record.](field-analysis_files/figure-html/rates-1.png)

Annual mean SST anomalies and the linear fit to daily anomalies at the
OSTIA site, 1991 to 2021.

The slope was 0.089 degrees Celsius per decade at this location. The
annual points summarise the daily anomalies for display. The fit uses
the daily values, so successive residuals may be correlated. We would
need to account for that dependence before drawing conclusions about
statistical significance.
