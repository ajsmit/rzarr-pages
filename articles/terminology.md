# Zarr terminology for working with environmental data

What was the significant wave height off western South Africa at 09:00
Coordinated Universal Time (UTC) on 15 February 2020? A map shows the
spatial variation at that hour. A time series shows how the waves
changed at one location. We can extract both from the same array of wave
heights, arranged by time, latitude and longitude.

We can store the wave heights in either **Zarr** or **Network Common
Data Form (NetCDF)**. Both formats let us save the coordinates alongside
the values. For analysis in Python, the **xarray** library combines the
values and their coordinates in a labelled array. In R, the **rzarr**
package returns a **base R array** of wave heights and a separate set of
coordinate vectors.

## How Zarr, xarray, NetCDF and R arrays represent wave heights

A **field** is a quantity measured or estimated across a set of
locations or times. The wave field has three **dimensions**, one for
each axis of the array. A **coordinate** gives a value along an axis,
such as longitude 16°E. The **index** gives the position of that value
along the axis.

![A NetCDF file and a Zarr store can represent the same wave field. In
Python the field can be an xarray DataArray. In R, rzarr returns an
array with separate coordinate vectors.
](figures/terminology-formats.png)

Two ways to store a wave field and two ways to represent the field
during analysis.

The table compares how each format stores the wave field and how you
work with the field in Python and R. The Zarr column uses Zarr-Python
and the NetCDF column uses the R package `ncdf4`. The symbols `a` and
`h` denote wave height arrays. On a small screen, scroll across the
table to see all the columns.

| Concept | Zarr | xarray | NetCDF | Base R arrays |
|:---|:---|:---|:---|:---|
| Collection | Group of arrays in a store | `Dataset` of related variables | File, with optional groups in the enhanced model | Named list of arrays |
| One field | Array at a path | `DataArray` | Named variable | Vector with a `dim` attribute |
| Axis names | Optional `dimension_names` in format 3 | `dims` | Named dimensions shared by variables | Optional `names(dimnames(h))` |
| Coordinates | Separate arrays by convention | `coords`, often indexed for selection | Coordinate variables such as `lon(lon)` | Optional character labels in `dimnames(h)` |
| Shape | `shape` | `shape`, or `sizes` by name | Lengths of the variable’s dimensions in order | `dim(h)` |
| Data type | `data_type` in format 3 | `dtype` of the current values | Variable type such as `float` | `typeof(h)`, here `double` |
| Units | Array attribute | `attrs["units"]` when present | Variable attribute | Optional `attr(h, "units")` |
| By position | `a[3, 0, 1]` | `a.isel(time=3, lat=0, lon=1)` | `start = c(2, 1, 4)` for this file | `h[4, 1, 2]` |
| By label | Find positions in coordinate arrays | `a.sel(lon=16)` | Match the longitude in the coordinate variable | `h[, , "16"]` if labelled |
| Chunks | Rectangular units of storage | Optional Dask blocks for computation | NetCDF-4 supports chunked storage | Ordinary arrays reside in memory |
| Compression | Codecs per array | Set through the storage format when saving | Filters on chunked NetCDF-4 variables | Applied separately when saving |
| Missing data | Storage fill and scientific missing codes may differ | Can mask codes and decode packed values on opening | `_FillValue` and `missing_value` attributes | `NA` or numeric `NaN` |
| Align two fields | Match coordinates in analysis software | Arithmetic normally keeps shared index labels | Match coordinates in analysis software | Arithmetic pairs positions |
| Broadcast a map | Performed after selecting data | By dimension name | Performed in analysis software | Use [`sweep()`](https://rdrr.io/r/base/sweep.html) with explicit axes |
| Mean over time | Read chunks and combine partial sums and counts | `a.mean("time")` | Read sections and combine partial sums and counts | `apply(h, c(2, 3), mean)` |

The [Zarr
specification](https://zarr-specs.readthedocs.io/en/latest/v3/core/index.html)
allows unnamed dimensions. For format 2, xarray uses the
[`_ARRAY_DIMENSIONS`
attribute](https://docs.xarray.dev/en/stable/internals/zarr-encoding-spec.html)
to record axis names. A dimension called `lon` identifies the axis. You
still need the longitude values to find 16°E.

Compare the [NetCDF data
model](https://docs.unidata.ucar.edu/netcdf-c/current/netcdf_data_model.html)
with [xarray data
structures](https://docs.xarray.dev/en/stable/user-guide/data-structures.html)
and [R
arrays](https://stat.ethz.ch/R-manual/R-devel/library/base/html/array.html).
For worked examples, see [R and
Zarr-Python](https://ajsmit.github.io/rzarr-pages/articles/r-and-python.md)
and [sharing labelled data with
xarray](https://ajsmit.github.io/rzarr-pages/articles/xarray.md).

## From a file to a store

In rzarr a **store** is a local directory containing Zarr arrays and
their descriptions. A **group** organises related arrays under a common
path. The top level is the root group.

Let’s convert the supplied WAVERYS reanalysis for six locations off
western South Africa. The record runs from 15 February to 16 March 2020
and contains eight three-hourly estimates per day at each location.

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`file`` ``<-`` `[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"waves"``)`\
`p`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(``file``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``,`\
`                      chunks ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``time ``=`` ``8``, lat ``=`` ``2``, lon ``=`` ``3``)``)`\
`info`` ``<-`` `[`zarr_info`](https://ajsmit.github.io/rzarr-pages/reference/zarr_info.md)`(``p``, ``"wave_height"``)`\
`info``[`[`c`](https://rdrr.io/r/base/c.html)`(``"dimensions"``, ``"shape"``, ``"chunks"``, ``"dtype"``)``]`

    ## $dimensions
    ## [1] "time" "lat"  "lon" 
    ## 
    ## $shape
    ## [1] 248   2   3
    ## 
    ## $chunks
    ## [1] 8 2 3
    ## 
    ## $dtype
    ## [1] "float64"

## Find the wave height at 32°S, 16°E

The **rank** is the number of dimensions. Here the rank is three and the
**shape** is 248 times by 2 latitudes by 3 longitudes. A **grid cell**
represents a spatial area identified here by its centre. A value at the
centre is a gridded estimate and may differ from a measurement at a
nearby mooring.

**Metadata** describe the values and their arrangement. An **attribute**
is a named item of metadata, such as the unit of wave height. The
**dataset** contains related fields including wind sea and primary
swell.

\
`coords`` ``<-`` `[`zarr_coords`](https://ajsmit.github.io/rzarr-pages/reference/zarr_coords.md)`(``p``, ``"wave_height"``)`\
`coords``$``lon`

    ## [1] 15 16 17

\
`coords``$``lat`

    ## [1] -32 -33

\
`coords``$``time``[``1``:``4``]`

    ## [1] "2020-02-15 00:00:00 UTC" "2020-02-15 03:00:00 UTC"
    ## [3] "2020-02-15 06:00:00 UTC" "2020-02-15 09:00:00 UTC"

![The northern middle cell of the map and the fourth point on the time
series both show 2.31 m at 32 degrees south, 16 degrees east.
](figures/terminology-wave.png)

WAVERYS significant wave height at 09:00 UTC and the three-hourly record
at one grid cell on 15 February 2020.

The fourth time, first latitude and second longitude give 2.31 m to two
decimal places. R counts from one. Python counts from zero. Both
[`zarr_read_variable()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)
and Zarr-Python follow the stored axis order for this array.

\
`h`` ``<-`` `[`zarr_read_variable`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)`(``p``, ``"wave_height"``)``$``data`\
[`round`](https://rdrr.io/r/base/Round.html)`(``h``[``4``, ``1``, ``2``]``, ``2``)`

    ## [1] 2.31

Check the order before supplying positions to
[`ncdf4::ncvar_get()`](https://rdrr.io/pkg/ncdf4/man/ncvar_get.html).
For this file, `ncdf4` presents longitude first and time last. The
`count` vector requests a single value along each dimension.

\
`nc`` ``<-`` ``ncdf4``::`[`nc_open`](https://rdrr.io/pkg/ncdf4/man/nc_open.html)`(``file``)`\
[`vapply`](https://rdrr.io/r/base/lapply.html)`(``nc``$``var``$``wave_height``$``dim``, ``function``(``d``)`` ``d``$``name``, `[`character`](https://rdrr.io/r/base/character.html)`(``1``)``)`

    ## [1] "lon"  "lat"  "time"

\
`value`` ``<-`` ``ncdf4``::`[`ncvar_get`](https://rdrr.io/pkg/ncdf4/man/ncvar_get.html)`(`\
`  ``nc``, ``"wave_height"``,`\
`  start ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``2``, ``1``, ``4``)``, count ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``1``, ``1``, ``1``)`\
`)`\
`ncdf4``::`[`nc_close`](https://rdrr.io/pkg/ncdf4/man/nc_close.html)`(``nc``)`\
[`round`](https://rdrr.io/r/base/Round.html)`(``value``, ``2``)`

    ## [1] 2.31

\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`isTRUE`](https://rdrr.io/r/base/Logic.html)`(`[`all.equal`](https://rdrr.io/r/base/all.equal.html)`(`[`as.numeric`](https://rdrr.io/r/base/numeric.html)`(``value``)``, ``h``[``4``, ``1``, ``2``]``)``)``)`

Run `print(p)` in R before the final cleanup and assign that path to `p`
in Python. Zarr-Python may warn about the `.rzarr.lock` file when
listing the group. rzarr uses that file to coordinate access to the
store. With [xarray
indexing](https://docs.xarray.dev/en/stable/user-guide/indexing.html)
you can specify the date and position directly.

``` python
import xarray as xr
import zarr

group = zarr.open_group(p, mode="r")
print(round(float(group["wave_height"][3, 0, 1]), 2))

with xr.open_zarr(p, consolidated=False, chunks=None) as ds:
    point = ds.wave_height.sel(time="2020-02-15T09:00:00", lat=-32, lon=16)
    print(round(float(point.values), 2))
```

## How much data does one request touch?

A **chunk** is a rectangular group of values stored and usually
compressed together. A **chunk shape** specifies the number of values
along each axis. This example groups one day and all six locations in
each chunk. Requesting one value can require decompressing all 48 values
in the chunk.

![One map intersects one daily chunk or six site chunks. A two-day
series intersects two daily chunks or one site chunk.
](figures/terminology-chunks.png)

The first two days, with 16 times down the rows and six sites across the
columns. Colour marks the requested values. Dark outlines mark chunk
boundaries. Counts include all values in the intersected chunks.

For one map we need six estimates. If each intersected chunk must be
decompressed in full, the daily layout requires 48 values and the site
layout requires 96. For a two-day record at one site the counts are 96
and 16, respectively. The requested estimates stay the same when we
change the layout. The number of bytes transferred also depends on
compression and caching.

A **map layout** groups many locations and relatively few times per
chunk. A **series layout** groups many dates and fewer locations. The
terms *Zarr maps* and *Zarr series* in the [31-year timing
comparison](https://ajsmit.github.io/rzarr-pages/articles/performance.md)
describe the choices made for that analysis. **Rechunking** changes
these groups while preserving the grid and measurements. **Regridding**
estimates values at different positions or over different areas and can
change the measurements.

A **codec** encodes or decodes the bytes representing the data.
Compression codecs such as Zstandard reduce storage requirements. A
**shard** in Zarr format 3 groups several chunks in one storage object.
A **block** is the portion processed at one time. A **tile** is a region
assigned to one task, which may process several blocks in sequence.

## Stored codes and physical measurements

A **data type** specifies how each value is represented. A float32 uses
four bytes and a float64 uses eight. An ordinary numeric R array uses
eight bytes per value. The space required in memory can exceed the size
of the compressed store.

**Packing** represents physical quantities with stored codes, often
integers. Climate and Forecast (CF) conventions describe the conversion.
Check missing codes before multiplying by `scale_factor` and adding
`add_offset`. A storage **fill value** supplies values for unwritten
positions. A scientific **missing value** indicates an unavailable
measurement. The meanings can differ, especially for zero.

Use
[`zarr_read()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read.md)
to inspect stored codes and
[`zarr_read_variable()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)
to apply supported CF decoding. A **calendar** specifies how elapsed
time relates to dates. A model with twelve 30-day months includes 30
February, so rzarr preserves such labels as text.

## Choose a location by label or index

A **selection** restricts the positions along one or more axes. A
**singleton dimension** has length one. Keeping the latitude and
longitude axes makes the position of a single series explicit.

\
`sea`` ``<-`` `[`zarr_dataset`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``p``)`\
`site`` ``<-`` `[`zarr_sel`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``sea``, lat ``=`` ``-``32``, lon ``=`` ``16``)`\
`day`` ``<-`` `[`zarr_isel`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``site``, time ``=`` ``1``:``8``)`\
`height`` ``<-`` `[`zarr_collect`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``day``$``wave_height``)`\
[`dim`](https://rdrr.io/r/base/dim.html)`(``height``$``data``)`

    ## [1] 8 1 1

\
[`head`](https://rdrr.io/r/utils/head.html)`(`[`as.data.frame`](https://rdrr.io/r/base/as.data.frame.html)`(``height``)``, ``3``)`

    ##                  time lat lon wave_height
    ## 1 2020-02-15 00:00:00 -32  16        2.31
    ## 2 2020-02-15 03:00:00 -32  16        2.30
    ## 3 2020-02-15 06:00:00 -32  16        2.31

A **tidy table** has one row per combination of coordinates and one
column per variable. Converting a large grid to a table repeats
coordinates across rows. Select a region before creating the table.

## Analyse several fields together

**Alignment** matches coordinate labels along shared dimensions.
Reversing the order of latitudes preserves the grid after alignment. A
shifted grid requires a spatial decision, such as interpolation.
**Broadcasting** applies a field across an absent dimension, as when
subtracting the mean at each site from every date.

![The northern row is first in one field and last in the other.
Reordering the second field by latitude pairs the two northern rows.
](figures/terminology-alignment.png)

Two maps on the same grid, before and after matching the second map to
the latitude order of the first. Each row spans 15°E to 17°E.

Base R pairs array elements by position, even when row labels differ.
For two collected fields,
[`zarr_align()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_align.md)
checks that both sets of coordinates match and reorders the second
field. Use `join = "inner"` to keep only shared labels, as in the
[default arithmetic in
xarray](https://docs.xarray.dev/en/stable/user-guide/computation.html#automatic-alignment).
Check the extent of the resulting grid before calculating a regional
mean.

A **delayed calculation** records the operations and data sources.
[`zarr_collect()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)
loads the result into R.
[`zarr_compute()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)
writes a new store in blocks. A **reduction** summarises values along
selected axes.

What was the departure from the daily mean at 09:00? Average the eight
estimates at each site on 15 February. The resulting map has two rows
and three columns. Subtracting the map from the original field applies
each site’s mean to all eight times at that site.

\
`first_day`` ``<-`` `[`zarr_isel`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``sea``$``wave_height``, time ``=`` ``1``:``8``)`\
`daily_mean`` ``<-`` `[`zarr_reduce`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)`(``first_day``, along ``=`` ``"time"``, statistic ``=`` ``"mean"``)`\
`departure`` ``<-`` `[`zarr_collect`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``first_day`` ``-`` ``daily_mean``)`\
[`round`](https://rdrr.io/r/base/Round.html)`(``daily_mean``$``data``[``1``, ``2``]``, ``3``)`

    ## [1] 2.289

\
[`round`](https://rdrr.io/r/base/Round.html)`(``departure``$``data``[``, ``1``, ``2``]``, ``3``)`

    ## [1]  0.021  0.011  0.021  0.021 -0.029 -0.049 -0.099  0.101

![Eight estimates give a daily mean of 2.289 m. Subtracting the same
mean from each estimate gives eight departures, including 0.021 m at
09:00. ](figures/terminology-mean.png)

Reduction over time and subtraction of the daily mean at 32°S, 16°E.
Departures use the unrounded mean.

At 09:00 the height exceeded the daily mean by about 2 cm. Each site has
a different daily mean. In base R,
[`sweep()`](https://rdrr.io/r/base/sweep.html) matches the map to the
latitude and longitude axes before subtracting the means.

\
`base_departure`` ``<-`` `[`sweep`](https://rdrr.io/r/base/sweep.html)`(``h``[``1``:``8``, , ``]``, `[`c`](https://rdrr.io/r/base/c.html)`(``2``, ``3``)``, ``daily_mean``$``data``, ``"-"``)`\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`isTRUE`](https://rdrr.io/r/base/Logic.html)`(`[`all.equal`](https://rdrr.io/r/base/all.equal.html)`(``base_departure``, ``departure``$``data``)``)``)`

We can also count how often the wind sea exceeded the primary swell at
each location over the full record. Summing the comparisons removes the
time axis and retains both spatial axes.

\
`higher`` ``<-`` ``sea``$``wind_wave_height`` ``>`` ``sea``$``swell_height`\
`counts`` ``<-`` `[`zarr_reduce`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)`(``higher``, along ``=`` ``"time"``, statistic ``=`` ``"sum"``)`\
[`as.data.frame`](https://rdrr.io/r/base/as.data.frame.html)`(``counts``)`

    ##   lat lon wind_wave_height_sum
    ## 1 -32  15                   74
    ## 2 -33  15                   91
    ## 3 -32  16                   56
    ## 4 -33  16                   87
    ## 5 -32  17                   34
    ## 6 -33  17                   63

\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(``p``, recursive ``=`` ``TRUE``)`

Each true comparison contributes one three-hourly sample. Adjacent
samples can belong to the same storm. A count of samples above a
threshold and a count of distinct events have different physical
meanings.

## Interpret a performance comparison

- **Elapsed time** measures the interval between starting and finishing
  a task. Check whether the timer includes opening files and writing
  results.
- **Peak resident memory** is the largest amount of physical memory used
  by a process during a run. One mebibyte (MiB) equals 1,048,576 bytes.
- A **warm cache** means that recently used data may remain in memory.
  Repeated analyses may spend less time retrieving bytes from disk.
- A **thread** runs within one process. Separate **worker processes**
  can run on different computers with access to the same files.
  **Out-of-core processing** here means calculating in blocks when the
  complete decoded array would exceed the available memory. A
  **distributed calculation** divides the work among processes that can
  finish independently before the final combination.
