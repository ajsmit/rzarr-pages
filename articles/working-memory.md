# How much memory does a coastal temperature analysis need?

How often did daily sea-surface temperature exceed 20 °C near the Cape?
A map of the answer needs one count per cell. The input has 11,323
measurements per ocean cell. Reading blocks lets us count warm days
without keeping the full time series for every location in memory.

The [UK Met Office OSTIA
reanalysis](https://doi.org/10.5067/GHOST-4RM02) from AfrOCE covers 1
January 1991 to 31 December 2021 in this example. The coastal selection
spans 16.8 to 20° E and 37 to 33.8° S at 0.05° spacing. Of 4,096 cells,
393 have no temperature observations and the remaining 3,703 have
complete records.

## Where were warm days most frequent?

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`sst`` ``<-`` `[`zarr_lazy`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``"coast.zarr"``, ``"sea_surface_temperature"``)`\
`stats`` ``<-`` `[`c`](https://rdrr.io/r/base/c.html)`(``"count"``, ``"sum"``)`\
[`zarr_explain`](https://ajsmit.github.io/rzarr-pages/reference/zarr_overview.md)`(``sst`` ``>`` ``20``, along ``=`` ``"time"``, statistic ``=`` ``stats``, workers ``=`` ``2``)`\
`days`` ``<-`` `[`zarr_reduce`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)`(``sst`` ``>`` ``20``, along ``=`` ``"time"``, statistic ``=`` ``stats``,`\
`                    na.rm ``=`` ``TRUE``, workers ``=`` ``2``, report ``=`` ``TRUE``)`\
`grid`` ``<-`` `[`zarr_as_data_frame`](https://ajsmit.github.io/rzarr-pages/reference/zarr_as_array.md)`(`[`list`](https://rdrr.io/r/base/list.html)`(``valid ``=`` ``days``$``count``, warm ``=`` ``days``$``sum``)``)`

\
`fraction`` ``<-`` ``100`` ``*`` ``grid``$``warm`` ``/`` ``grid``$``valid`\
`lon`` ``<-`` `[`sort`](https://rdrr.io/r/base/sort.html)`(`[`unique`](https://rdrr.io/r/base/unique.html)`(``grid``$``lon``)``)`\
`lat`` ``<-`` `[`sort`](https://rdrr.io/r/base/sort.html)`(`[`unique`](https://rdrr.io/r/base/unique.html)`(``grid``$``lat``)``)`\
`z`` ``<-`` `[`matrix`](https://rdrr.io/r/base/matrix.html)`(``NA_real_``, `[`length`](https://rdrr.io/r/base/length.html)`(``lon``)``, `[`length`](https://rdrr.io/r/base/length.html)`(``lat``)``)`\
`z``[`[`cbind`](https://rdrr.io/r/base/cbind.html)`(`[`match`](https://rdrr.io/r/base/match.html)`(``grid``$``lon``, ``lon``)``, `[`match`](https://rdrr.io/r/base/match.html)`(``grid``$``lat``, ``lat``)``)``]`` ``<-`` ``fraction`\
`palette`` ``<-`` `[`hcl.colors`](https://rdrr.io/r/grDevices/palettes.html)`(``45``, ``"YlOrRd"``, rev ``=`` ``TRUE``)`\
`old`` ``<-`` `[`par`](https://rdrr.io/r/graphics/par.html)`(``mar ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``4``, ``4``, ``1``, ``1``)``, bg ``=`` ``"white"``)`\
[`plot.new`](https://rdrr.io/r/graphics/frame.html)`(``)`\
[`plot.window`](https://rdrr.io/r/graphics/plot.window.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``16.8``, ``20.85``)``, `[`c`](https://rdrr.io/r/base/c.html)`(``-``37``, ``-``33.8``)``)`\
[`rect`](https://rdrr.io/r/graphics/rect.html)`(``16.8``, ``-``37``, ``20``, ``-``33.8``, col ``=`` ``"#CED6DC"``, border ``=`` ``NA``)`\
[`image`](https://rdrr.io/r/graphics/image.html)`(``lon``, ``lat``, ``z``, col ``=`` ``palette``, zlim ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``0``, ``45``)``, add ``=`` ``TRUE``)`\
[`axis`](https://rdrr.io/r/graphics/axis.html)`(``1``, ``17``:``20``)`\
[`axis`](https://rdrr.io/r/graphics/axis.html)`(``2``, ``-``37``:``-``34``, las ``=`` ``1``)`\
[`title`](https://rdrr.io/r/graphics/title.html)`(``xlab ``=`` ``"Longitude (degrees east)"``, ylab ``=`` ``"Latitude (degrees north)"``)`\
`edges`` ``<-`` `[`seq`](https://rdrr.io/r/base/seq.html)`(``-``36.8``, ``-``34.1``, length.out ``=`` ``46``)`\
[`rect`](https://rdrr.io/r/graphics/rect.html)`(``20.15``, ``edges``[``-``46``]``, ``20.32``, ``edges``[``-``1``]``, col ``=`` ``palette``, border ``=`` ``NA``)`\
[`text`](https://rdrr.io/r/graphics/text.html)`(``20.38``, ``edges``[`[`seq`](https://rdrr.io/r/base/seq.html)`(``1``, ``46``, ``9``)``]``, `[`paste0`](https://rdrr.io/r/base/paste.html)`(`[`seq`](https://rdrr.io/r/base/seq.html)`(``0``, ``45``, ``9``)``, ``"%"``)``, adj ``=`` ``0``)`

![Map of the percentage of days above 20 degrees Celsius. Highest values
occur in the south-east and cells without observations are
grey.](working-memory_files/figure-html/coast-1.png)

Percentage of days with sea-surface temperature above 20 °C in the OSTIA
reanalysis from 1991 to 2021. Grey cells have no measurements.

\
[`par`](https://rdrr.io/r/graphics/par.html)`(``old``)`

At the south-eastern corner, 4928 days exceeded 20 °C (43.5% of the
record). A zero count can mean either no warm days or no measurements.
Dividing by the valid count leaves unsampled cells blank. This fixed
temperature criterion describes warm days. Identifying a marine heatwave
also requires a seasonal threshold and a duration rule. See the
[heatwave3
guide](https://ajsmit.github.io/rzarr-pages/articles/heatwave3.md).

rzarr 3.1.2 calculates both counts in one pass. In the plan,
`output_bytes` covers the two numeric maps. The block allowance
describes the temporary space budgeted for processing. R and GDAL also
use memory, so the peak for the entire process needs a separate
measurement.

## Process the record with a 256 MiB limit

Two R processes shared a Debian Linux container with a 256 MiB memory
limit and swap disabled. The decoded array of doubles would take 354
MiB. We split the time axis at a block boundary, giving the first
process 5,673 dates and the second 5,650. Each process counted valid
measurements and warm days for the full grid.

\
`tasks`` ``<-`` `[`zarr_plan`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md)`(``sst`` ``>`` ``20``, ``"warm-job"``, ``"time"``, tiles ``=`` ``2``,`\
`                   action ``=`` ``"totals"``, na.rm ``=`` ``TRUE``)`\
`tasks`

Run each line below in a separate R process with the same working
directory. A shared filesystem with the same input path on both machines
also works.

\
`rzarr``::`[`zarr_run_tile`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md)`(``"warm-job"``, ``1``)`\
`rzarr``::`[`zarr_run_tile`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md)`(``"warm-job"``, ``2``)`

After both processes finish, combine the results in a single session.

\
`combined`` ``<-`` `[`zarr_finish`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md)`(``"warm-job"``)`\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`isTRUE`](https://rdrr.io/r/base/Logic.html)`(`[`all.equal`](https://rdrr.io/r/base/all.equal.html)`(``days``, ``combined``)``)``)`

The two process peaks were 102.0 and 102.6 MiB. Their sum of 204.5 MiB
is an upper bound on the simultaneous resident memory of the two
workers. The measurements include shared library pages in each process.
All 4,096 counts agreed with a separate NumPy calculation. Of 41,929,069
valid cell days, 11,782,004 exceeded 20 °C. The container test used two
processes on one machine.

Completed tiles can be reused after an interruption. Keep the input
stores unchanged and rerun the same tile numbers. To save a new
multidimensional field, use `action = "compute"`, specify the variable
name and units, then give
[`zarr_finish()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md)
a new destination. For events that can span a time boundary, divide the
region spatially and retain the complete time axis at each location.

## When the archive has a different path on the second machine

Create the plan once. Copy `plan.rds` to an empty directory called
`warm-job` on the second machine. In separate sessions, run tile 1 on
the first machine and tile 2 on the second.

\
`# First machine`\
`rzarr``::`[`zarr_run_tile`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md)`(``"warm-job"``, ``1``)`\
\
`# Second machine`\
`rzarr``::`[`zarr_run_tile`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md)`(``"warm-job"``, ``2``, store ``=`` ``"/data/coast.zarr"``)`

The same coordinate labels can occur in two versions of an archive.
Before starting, verify the input files against the same source. rzarr
checks the variable metadata and coordinates. A missing chunk can
represent missing observations, so a partial copy of a store requires
particular care.

Transfer the completed `tile-2` directory to `incoming/tile-2` on the
first machine. Keep the incoming files separate from the job directory
until the transfer finishes.

\
`rzarr``::`[`zarr_import_tile`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md)`(``"warm-job"``, ``"incoming/tile-2"``)`\
`maps`` ``<-`` ``rzarr``::`[`zarr_finish`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md)`(``"warm-job"``)`

A repeated import checks the existing result and leaves an identical
copy unchanged. Each machine can lock files only within its filesystem.
Assign distinct tile numbers to avoid repeating work on separate hosts.

## Compare the same calculations in R and Python

We calculated six annual statistics for each cell, namely mean, sum,
minimum, maximum, sample standard deviation and valid count. Both
regions have 46,379,008 positions. Offshore, the complete grid spans 14
to 17.2° E at the same latitudes. Each offshore chunk contains 11,323
days by 8 by 8 cells. Coastal chunks contain 31 days by 32 by 32 cells.
The regions differ in both missing values and chunk layout, so
comparisons between regions cannot isolate either effect.

The table reports median elapsed milliseconds and peak resident memory
in MiB over three fresh processes per configuration after one untimed
verification round. We rotated the execution order and used a warm
filesystem cache. **Base** is the import-only peak in separate
processes. **Extra** is the median difference between paired peaks, an
estimate of additional memory. The estimate includes runtime overhead.

| engine        | workers |     ms |  Peak | Base | Extra |
|:--------------|--------:|-------:|------:|-----:|------:|
| rzarr 2.0.0   |       1 |  465.4 | 109.8 | 89.7 |  20.0 |
| rzarr 2.1.0   |       1 |  279.7 | 107.9 | 89.7 |  18.2 |
| Zarr + NumPy  |       1 |  718.7 | 192.6 | 47.3 | 145.3 |
| xarray + Dask |       1 | 1236.8 | 326.1 | 92.3 | 234.0 |
| rzarr 2.0.0   |       2 |  267.3 | 110.2 | 89.7 |  20.5 |
| rzarr 2.1.0   |       2 |  160.5 | 108.4 | 89.7 |  18.5 |
| Zarr + NumPy  |       2 |  442.5 | 331.4 | 47.3 | 284.1 |
| xarray + Dask |       2 |  869.1 | 331.6 | 92.3 | 239.3 |

Annual summaries on the coastal grid. {.table}

The coastal calculation used less time and peak memory in rzarr 2.1.0
than in the tested Python programs. NumPy processed a 32 by 32 tile over
all years at once. rzarr updated the statistics as successive 31-day
blocks arrived. Smaller NumPy tiles could reduce the peak at the cost of
additional reads.

| engine        | workers |    ms |  Peak | Base | Extra |
|:--------------|--------:|------:|------:|-----:|------:|
| rzarr 2.0.0   |       1 | 398.6 | 113.7 | 89.7 |  24.1 |
| rzarr 2.1.0   |       1 | 322.8 | 112.3 | 89.7 |  22.2 |
| Zarr + NumPy  |       1 | 300.8 |  65.7 | 47.3 |  18.4 |
| xarray + Dask |       1 | 462.9 | 138.2 | 92.3 |  46.0 |
| rzarr 2.0.0   |       2 | 218.7 | 119.6 | 89.7 |  29.9 |
| rzarr 2.1.0   |       2 | 179.2 | 117.8 | 89.7 |  28.1 |
| Zarr + NumPy  |       2 | 165.0 |  73.8 | 47.3 |  26.5 |
| xarray + Dask |       2 | 319.4 | 152.5 | 92.3 |  60.1 |

Annual summaries on the offshore grid. {.table}

Offshore, NumPy was faster and used less memory at both worker counts.
The smaller spatial tiles permit processing a complete time series
without loading a large fraction of the grid.

| engine       | workers |    ms |  Peak | Base | Extra |
|:-------------|--------:|------:|------:|-----:|------:|
| rzarr 2.0.0  |       1 | 400.6 | 814.7 | 89.7 | 725.1 |
| rzarr 2.1.0  |       1 | 358.8 | 464.1 | 89.7 | 374.4 |
| Zarr + NumPy |       1 | 268.7 | 582.4 | 47.3 | 535.1 |

Collect the entire offshore array as double-precision temperatures in
kelvin. {.table}

In the last comparison, both languages added 273.15 to the Celsius
measurements. The new R code decodes and transforms the newly read
buffer in place. Peak memory fell by about 351 MiB compared with rzarr
2.0.0. NumPy used a separate double array for the addition. In-place
NumPy arithmetic could also reduce that peak.

## Reproduce the measurements

[Download the scripts, map counts and individual
measurements](https://ajsmit.github.io/rzarr-pages/data/matched-workers.zip).
The files include the map data used above. Repeating the timings
requires access to the AfrOCE regional OSTIA source. The monthly
climatology in the package cannot replace the daily records.

``` sh
python prepare.py /path/to/regional/ostia/sst.zarr data
python compare.py data /path/to/lib-2.0.0 /path/to/lib-2.1.0 > rerun.csv
Rscript coast.R data/coast.zarr rerun-map.csv
```

The comparison used an Apple M5 Max with 64 GB of memory, macOS 27.3, R
4.6.2, GDAL 3.12.3, Zarr-Python 3.4.2, NumPy 2.5.5, xarray 2026.12.0 and
Dask 2026.11.0. The timer includes opening the store, reading and
calculation. Imports and writing the verification arrays are excluded.
We used one or two calculation workers and limited internal Zarr
concurrency and numerical library threads to one. The xarray calculation
uses Dask to schedule the same NumPy function for each spatial tile.
Every verification run compared the result arrays and missing positions
at relative tolerance 10⁻¹⁰ and absolute tolerance 10⁻⁹.

The memory-limited test used R 4.5.0 and GDAL 3.13.3 on Debian 13. In a
Linux container with the stated limits, place `tiles.R` and
`run-tiles.sh` alongside `coast.zarr`. Run `sh run-tiles.sh warm-job`
with GNU time installed. The included log records the memory limits and
the peak resident sizes in KiB.
