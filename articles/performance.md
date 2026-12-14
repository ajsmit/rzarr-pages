# Timing NetCDF, Zarr and heatwave3 on 31 years of daily data

## What are Zarr maps and Zarr series?

**Zarr maps** is the name we give to a layout in which one chunk
contains the entire 64 by 64 spatial grid for up to 31 consecutive days.
A chunk is the part of an array that the software compresses and
retrieves as a unit. To see the sea-surface temperature across the
region on one day, we need only one of these chunks.

**Zarr series** is our name for a layout in which one chunk contains all
11,323 days for a smaller tile of 16 by 16 cells. To follow a heatwave
at one site from 1991 to 2021, we need only the chunk containing that
site.

Both stores contain the same temperatures at the same positions and
dates. The names describe two choices of chunk shape for this
comparison. Zarr allows many other shapes. We use the same two layouts
in NetCDF.

![Time increases upwards. A map chunk spans the full horizontal grid for
31 days. A series chunk spans the full time axis over a 16 by 16
tile.](performance_files/figure-html/chunk-geometry-1.png)

Two ways to divide the same daily temperature array into chunks. Colour
identifies one chunk in each layout. The map diagram shows only a few
time intervals and exaggerates the thickness of a 31-day chunk.

| Selection                | Map chunks touched | Series chunks touched |
|:-------------------------|-------------------:|----------------------:|
| One date, the whole grid |                  1 |                    16 |
| One site, all dates      |                366 |                     1 |
| All dates and all cells  |                366 |                    16 |

The last map chunk contains only eight days of observations. A series
chunk contains more values than a map chunk, so chunk counts alone
cannot predict elapsed time. A small region that straddles a tile
boundary can also require several series chunks. See
[`vignette("terminology", package = "rzarr")`](https://ajsmit.github.io/rzarr-pages/articles/terminology.md)
for illustrated examples of how dimensions, coordinates and selections
relate to storage.

## How many chunks should R read at once?

A satellite map can intersect dozens of chunks when the archive is
arranged by time series. With one reader, R finishes one chunk before
starting the next. Several readers can decompress different chunks at
the same time. Each needs working memory. They write to separate
positions in the same result array.

In rzarr 3.1.0 the default, `speed = 1`, favours speed. On a laptop with
little free memory, try `speed = 0`. To share the computer with another
analysis, try an intermediate value. The example compares two ways of
retrieving the same month at every depth off western South Africa.

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`water`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`\
`  `[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"profiles"``)``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``,`\
`  chunks ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``time ``=`` ``3``, depth ``=`` ``5``, lat ``=`` ``7``, lon ``=`` ``3``)`\
`)`\
`month`` ``<-`` `[`zarr_isel`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(`[`zarr_dataset`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``water``)``$``temperature``, time ``=`` ``2``)`\
`serial`` ``<-`` `[`zarr_collect`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``month``, speed ``=`` ``0``)`\
`shared`` ``<-`` `[`zarr_collect`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``month``, speed ``=`` ``0.5``, workers ``=`` ``4``)`\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`identical`](https://rdrr.io/r/base/identical.html)`(``serial``, ``shared``)``)`\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(``water``, recursive ``=`` ``TRUE``)`

The bundled file is small enough for the serial shortcut. On a larger
field, the following limits apply if the selection intersects at least
ten chunks and the workspace can accommodate ten readers.

| Setting        | Maximum simultaneous readers with a ceiling of ten |
|:---------------|---------------------------------------------------:|
| `speed = 0`    |                                                  1 |
| `speed = 0.25` |                                                  3 |
| `speed = 0.5`  |                                                  6 |
| `speed = 0.75` |                                                  8 |
| `speed = 1`    |                                                 10 |

For a session, set
`options(rzarr.speed = 0.5, rzarr.memory = "128 MiB")`. An explicit
argument applies to one call. A single chunk needs only one reader. For
a large single chunk containing several complete histories, heatwave3
can analyse different cells concurrently after
[`zarr_heatwaves()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_heatwaves.md)
reads the block. The memory allowance guides the choice of workers. The
final array or event table must fit in memory alongside the working
buffers.

The historical measurements below predate this control. Repeating the
examples with another version, processor or file layout may change the
relative timings.

## Which layout helps a heatwave analysis?

Would converting a NetCDF archive to Zarr shorten a heatwave analysis?
The answer depends on the region requested, how often the analysis runs
and how the measurements are grouped on disk. Retrieving a small spatial
tile over decades favours chunks that include many dates. Retrieving a
map for one day favours short time intervals.

In the measurements below, changing the chunk layout reduced the time
for a complete heatwave analysis more than changing the file format.
Zarr was faster for several repeated reads. Direct NetCDF gave the
shortest median time for full event detection on the layout designed for
time series.

## Compare the same data and computations

The [UK Met Office OSTIA analysis](https://doi.org/10.5067/GHOST-4RM02)
from AfrOCE covers 11,323 consecutive daily fields from 1 January 1991
to 31 December 2021. We selected 64 by 64 centres between 37 and 33.8
degrees south and 14 and 17.2 degrees east. The grid spacing is 0.05
degrees. All 46,379,008 sea-surface temperatures were finite. A complete
array of R doubles occupies about 354 MiB before copying or labelling.

The original benchmark NetCDF file stores single-precision Celsius
temperatures in chunks of 31 days by 64 by 64 cells. We recoded the same
values into a second NetCDF file and two format 3 Zarr stores. Each
format uses both the map layout and a series layout of 11,323 days by 16
by 16 cells. NetCDF uses DEFLATE level 1 and Zarr uses GDAL’s default
Zstandard compression. The comparison includes the libraries,
compression methods and R interfaces. These timings cannot isolate a
file format effect.

The selection for the first five tasks covers four by four cells at the
south-western corner over the entire record. The last two tasks
calculate the same unweighted mean over the complete grid. The mean is a
check on the computation. An area-weighted regional estimate would
require cell areas.

|                       | NetCDF maps | Zarr maps   | NetCDF series | Zarr series |
|:----------------------|:------------|:------------|:--------------|:------------|
| R array               | 167.7 (0.1) | 117.5 (2.7) | 13.4 (0.6)    | 9.2 (0.3)   |
| Tidy data frame       | 169.3 (0.3) | 129.3 (4.1) | 14.9 (0.2)    | 13.5 (0.4)  |
| Array and daily flags | 170.4 (0.9) | 119.5 (0.2) | 15.9 (2.3)    | 11.4 (0.4)  |
| Table and daily flags | 172.0 (0.3) | 131.4 (0.2) | 17.6 (0.2)    | 16.3 (0.9)  |
| Full events           | 211.1 (0.7) | 207.6 (4.9) | 60.6 (0.5)    | 64.6 (1.2)  |
| Mean in blocks        | 387.7 (9.2) | 263.7 (0.5) | 571.2 (4.4)   | 206.8 (7.9) |
| Mean in memory        | 709.1 (9.7) | 244.9 (3.8) | 745.8 (9.6)   | 196.5 (7.7) |

Median elapsed milliseconds across five runs. Parentheses give the
interquartile range in milliseconds. {.table style="width:99%;"}

![Elapsed milliseconds by task for two formats and two chunk layouts on
a logarithmic scale.](performance_files/figure-html/times-plot-1.png)

### What each timing includes

The array route reads temperatures in time, latitude and longitude
order. The NetCDF route includes the axis permutation from ncdf4. The
table route constructs a date, latitude, longitude and temperature
column for 181,168 rows. Each timed request opens and closes the source.

Daily classification uses
[`heatwave3::detect_event_array3()`](https://robwschlegel.github.io/heatwave3/reference/detect_event_array3.html)
with the seasonal means and thresholds from a previous calculation. It
includes the input read. The table route also reconstructs the
time-first array, using the original row order. If values are already in
array form, a table adds work before classification.

Full events include a fresh 1991 to 2020 climatology and creation of the
climatology, events and daily NetCDF files. The direct route calls
[`heatwave3::detect3()`](https://robwschlegel.github.io/heatwave3/reference/detect3.html)
on NetCDF. The Zarr route calls
[`zarr_detect()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_detect.md),
which exports the selected temperatures to a temporary NetCDF file
before calling the same detector. Both use one thread and calculate
categories. Output deletion is outside the timing.

For a series layout the Zarr array read was 1.45 times as fast as the
corresponding NetCDF read. Full detection took 64.6 ms via Zarr and 60.6
ms directly from NetCDF. Switching from map chunks to series chunks
within NetCDF reduced the median full detection time from 211.1 to 60.6
ms. These measurements support a practical choice for repeated analyses
of this spatial extent. They provide no general test of statistical
significance.

## Include the cost of conversion

A new Zarr store requires an initial read and write. Each row below
starts with the NetCDF map file. The projection uses a fixed selection,
unchanged data and the observed median times. The conversion count is
one per archive. The break-even column gives the first whole number of
full event analyses for which the estimated total time falls below the
cost of using the original NetCDF file repeatedly.

| Route         | Convert (s) | One run (s) | 100 runs (s) | Break-even runs |
|:--------------|------------:|------------:|-------------:|:----------------|
| NetCDF maps   |        0.00 |        0.21 |        21.11 | Original        |
| Zarr maps     |       11.11 |       11.32 |        31.88 | 3240            |
| NetCDF series |        3.96 |        4.02 |        10.02 | 27              |
| Zarr series   |       20.46 |       20.53 |        26.92 | 140             |

Small differences in elapsed time make the break-even estimate unstable.
Use local measurements before converting a large archive. If the desired
Zarr store already exists, the initial conversion cost is zero.

## Process a larger array than the R vector heap

The full-array calculation reads all measurements and calls
[`mean()`](https://rdrr.io/r/base/mean.html). The block calculation
accumulates sums and counts in the original storage layout. Its largest
transfer contains 11,323 by 16 by 16 values, about 22.1 MiB of doubles.
In a separate R process with a 160 MiB vector heap limit, all four block
calculations returned 18.454378799063 degrees Celsius to the displayed
precision. The limit applies to R vectors. Native codec buffers and the
operating system file cache use separate memory. The timing table uses
the ordinary unrestricted session.

A heatwave can extend across a block boundary. For event duration, keep
the full time axis and iterate over spatial tiles. Summing the durations
of events detected independently in successive months can give a
different result.

## Run a smaller comparison on your computer

The single-cell time series in rzarr covers the same dates. The small
example illustrates the calls and includes opening the files. Its
timings will differ from the larger grid. Use several repetitions for a
local comparison.

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`file`` ``<-`` `[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"sst-series"``)`\
`key`` ``<-`` ``"sea_surface_temperature"`\
`read_file`` ``<-`` ``function``(``)`` ``{`\
`  ``nc`` ``<-`` ``ncdf4``::`[`nc_open`](https://rdrr.io/pkg/ncdf4/man/nc_open.html)`(``file``)`\
`  `[`on.exit`](https://rdrr.io/r/base/on.exit.html)`(``ncdf4``::`[`nc_close`](https://rdrr.io/pkg/ncdf4/man/nc_close.html)`(``nc``)``)`\
`  `[`aperm`](https://rdrr.io/r/base/aperm.html)`(``ncdf4``::`[`ncvar_get`](https://rdrr.io/pkg/ncdf4/man/ncvar_get.html)`(``nc``, ``key``, collapse_degen ``=`` ``FALSE``)``)`\
`}`\
`build`` ``<-`` `[`system.time`](https://rdrr.io/r/base/system.time.html)`(``{`\
`  ``p`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(``file``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``,`\
`                         chunks ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``time ``=`` ``11323``, lat ``=`` ``1``, lon ``=`` ``1``)``)`\
`}``)`\
`direct`` ``<-`` ``read_file``(``)`\
`labelled`` ``<-`` `[`zarr_read_variable`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)`(``p``, ``key``)`\
`tab`` ``<-`` `[`as.data.frame`](https://rdrr.io/r/base/as.data.frame.html)`(``labelled``)`\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`isTRUE`](https://rdrr.io/r/base/Logic.html)`(`[`all.equal`](https://rdrr.io/r/base/all.equal.html)`(``direct``, ``labelled``$``data``)``)``,`\
`          `[`isTRUE`](https://rdrr.io/r/base/Logic.html)`(`[`all.equal`](https://rdrr.io/r/base/all.equal.html)`(``direct``, `[`array`](https://rdrr.io/r/base/array.html)`(``tab``[[``key``]``]``, `[`dim`](https://rdrr.io/r/base/dim.html)`(``direct``)``)``)``)``)`

\
`build`\
[`system.time`](https://rdrr.io/r/base/system.time.html)`(`[`replicate`](https://rdrr.io/r/base/lapply.html)`(``10``, ``read_file``(``)``, simplify ``=`` ``FALSE``)``)`\
[`system.time`](https://rdrr.io/r/base/system.time.html)`(`[`replicate`](https://rdrr.io/r/base/lapply.html)`(``10``, `[`zarr_read_variable`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)`(``p``, ``key``)``$``data``, simplify ``=`` ``FALSE``)``)`\
[`system.time`](https://rdrr.io/r/base/system.time.html)`(`[`replicate`](https://rdrr.io/r/base/lapply.html)`(``10``, `[`as.data.frame`](https://rdrr.io/r/base/as.data.frame.html)`(`[`zarr_read_variable`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)`(``p``, ``key``)``)``,`\
`                      simplify ``=`` ``FALSE``)``)`\
`baseline`` ``<-`` `[`c`](https://rdrr.io/r/base/c.html)`(``"1991-01-01"``, ``"2020-12-31"``)`\
[`system.time`](https://rdrr.io/r/base/system.time.html)`(``a`` ``<-`` ``heatwave3``::`[`detect3`](https://robwschlegel.github.io/heatwave3/reference/detect3.html)`(``file``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``, ``baseline``,`\
`                                    var_name ``=`` ``key``, daily ``=`` ``"also"``,`\
`                                    n_threads ``=`` ``1L``, quiet ``=`` ``TRUE``)``)`\
[`system.time`](https://rdrr.io/r/base/system.time.html)`(``b`` ``<-`` `[`zarr_detect`](https://ajsmit.github.io/rzarr-pages/reference/zarr_detect.md)`(``p``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``, ``baseline``, daily ``=`` ``"also"``,`\
`                             n_threads ``=`` ``1L``, quiet ``=`` ``TRUE``)``)`\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(`[`unname`](https://rdrr.io/r/base/unname.html)`(``a``)``, `[`unname`](https://rdrr.io/r/base/unname.html)`(``b``)``)``)`

\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(``p``, recursive ``=`` ``TRUE``)`

## Reproduce the larger experiment

The installed scripts and measurements are in
`system.file("benchmarks", package = "rzarr")`. The full AfrOCE archive
is a separate input. Run `prepare.R` with that OSTIA store and a new
output path ending in `maps.nc`. Run `convert.R` on the directory, then
`measure.R` on the same directory. Use three fresh directories for the
conversion trials, each containing the same `maps.nc`. To repeat the
memory check, run `R_MAX_VSIZE=160M Rscript measure.R DIRECTORY blocks`.

The measurements used an Apple M5 Max with 64 GB RAM, macOS 27.3, R
4.6.2, rzarr 1.2.0, GDAL 3.12.3, ncdf4 1.24 and heatwave3 1.6.4. Before
timing, the script compared the arrays, tables, daily flags, whole-grid
means and all variables in the three event products. Five measured
rounds rotated the route order. Each timed operation followed garbage
collection. The operating system cache remained warm. Network transfer
and the initial construction of the common input file were outside the
comparison.

## Compare the same Zarr data in R and Python

A first comparison of rzarr 1.2.0 with Zarr-Python 3.4.2 used the series
store and fresh processes. R read the 4 by 4 tile in 17 ms and
calculated the full mean in 227 ms. Python took 10.3 and 134.5 ms. Each
value is a median of five runs. The R loop converted each input block to
an R array of doubles before summing the values.

The compiled
[`zarr_mean()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_mean.md)
in rzarr 1.3.0 retains single precision during transfer and sums the
values in double precision. For ordinary Zstandard chunks in format 3,
GDAL can decompress directly into the calculation buffer. The same codec
can decode a three-dimensional tile from a single chunk. Each worker
uses an independent GDAL dataset. A second layout reduces the spatial
size of each chunk to 4 by 4 cells. Both layouts contain the full 11,323
days per chunk.

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`key`` ``<-`` ``"sea_surface_temperature"`\
[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(``"maps.nc"``, ``"tiles.zarr"``,`\
`                 chunks ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``time ``=`` ``11323``, lat ``=`` ``4``, lon ``=`` ``4``)``)`\
[`zarr_mean`](https://ajsmit.github.io/rzarr-pages/reference/zarr_mean.md)`(``"tiles.zarr"``, ``key``, workers ``=`` ``4``)`

The Python comparison used NumPy 2.5.5 with double-precision sums. Both
the R loop and the Python loop requested 16 by 16 cells at a time. The
parallel Python runs distributed those requests across a thread pool.
The native R runs distributed storage chunks across C++ workers. The
worker counts refer to the application. Libraries can also use internal
threads. Each tile request returned an array of doubles. The script
checked the output bytes in R array order after each run.

| Layout   | Method      |    ms |   MiB | Process |
|:---------|:------------|------:|------:|--------:|
| 16 by 16 | R loop      | 200.0 | 168.1 |   337.1 |
| 16 by 16 | R native, 1 | 134.0 | 113.0 |   274.1 |
| 16 by 16 | R native, 2 |  71.0 | 130.8 |   207.6 |
| 16 by 16 | R native, 4 |  42.0 | 152.9 |   178.4 |
| 16 by 16 | Python loop | 131.5 |  81.0 |   251.9 |
| 16 by 16 | Python, 2   |  76.6 | 103.1 |   199.4 |
| 16 by 16 | Python, 4   |  47.7 | 147.8 |   172.3 |
| 4 by 4   | R loop      | 305.0 | 145.9 |   443.2 |
| 4 by 4   | R native, 1 | 162.0 |  95.7 |   297.7 |
| 4 by 4   | R native, 2 |  84.0 |  97.2 |   221.7 |
| 4 by 4   | R native, 4 |  48.0 |  99.6 |   186.3 |
| 4 by 4   | Python loop | 110.3 |  77.2 |   233.2 |
| 4 by 4   | Python, 2   |  90.8 |  94.3 |   217.2 |
| 4 by 4   | Python, 4   |  90.0 | 140.8 |   211.7 |

Whole-grid mean. Median operation time (ms), peak resident memory (MiB)
and total process time (ms) over five runs. Numbers beside methods
denote workers. {.table}

| Layout   | Method |   ms |   MiB | Process |
|:---------|:-------|-----:|------:|--------:|
| 16 by 16 | R      | 11.0 | 113.9 |   147.0 |
| 16 by 16 | Python | 10.3 |  64.6 |   134.7 |
| 4 by 4   | R      |  4.0 |  99.7 |   139.1 |
| 4 by 4   | Python |  2.7 |  50.2 |   122.1 |

One 4 by 4 tile for 31 years. Columns use the same units as the
whole-grid comparison. {.table}

On the smaller chunks, four R workers calculated the full mean in 48 ms
with a peak of 100 MiB. Four Python workers took 90 ms and 141 MiB. With
the larger chunks the corresponding times were 42 and 48 ms, although
the complete Python process finished sooner. Python also used less
memory for a single tile on both layouts.

Each process opened the store after loading its libraries. Operation
times exclude startup and output comparisons. Total process times
include startup and writing the result for verification. Peak memory
includes the runtime, libraries, computation and output. Separate
processes that loaded the packages without opening a store reached
median peaks of 90 MiB for R and 45 MiB for Python. These totals
describe the tested installations. For a long interactive session the
time per operation can be more useful than the duration of a fresh
process.

To repeat the comparison on macOS, create the two stores as above. Run
`python compare.py DIRECTORY` in the scripts folder. The script uses
`/usr/bin/time -l`, discards one preliminary round and reverses the
method order in successive rounds. The files `equivalence.csv` and
`after.csv` contain the original and revised measurements. Use the
original R package and the `--original` option for the first comparison.
A shared result for these calculations establishes numerical agreement
on this dataset. Other selections, compressors and computers require
independent timings.
