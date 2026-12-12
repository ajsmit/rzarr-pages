# Why use rzarr? A guide to maps and time series in R

On how many days did sea-surface temperature off the Cape exceed 20 °C
between 1991 and 2021? At 36.975°S, 19.975°E the answer was **4,928
days**. To see where warm days were most frequent, we need a count for
each location.

**The rzarr package lets you analyse a large record in R while most of
the data stay on disk.** Zarr is a format for storing data such as daily
sea-surface temperatures. With rzarr you can write a comparison such as
`temperature > 20` and count the warm days at each location. The package
reads a portion of the record, updates the counts and reuses the memory
for the next portion.

A **grid** defines the location and boundaries of each **cell**, the
area represented by one value.

A **map** shows how a quantity varies from place to place. Two maps can
use the same grid even if one shows temperature and the other shows wave
height.

In our [coastal temperature
analysis](https://ajsmit.github.io/rzarr-pages/articles/working-memory.html),
we used **one grid** with 64 rows and 64 columns. Each of the **11,323
daily maps** gave the sea-surface temperature for one day on that grid.
Counting warm days in each cell gave us a single map for the full 31
years.

Loading all 31 years into R at once would have required 354 mebibytes
(MiB) of memory for the temperatures alone. Two R sessions completed the
calculation with a shared limit of **256 MiB**.

We also counted days with measurements at each location so we could
distinguish places with no warm days from places with no observations.

## What does a map have in common with a time series?

Consider the wave heights off western South Africa. The Global Ocean
Waves Reanalysis (WAVERYS) combines observations with a model to
estimate sea conditions. The example in rzarr covers six locations at
three-hour intervals from 15 February to 16 March 2020.

An **array** arranges values along one or more axes called
**dimensions**. Here the axes are time, latitude and longitude.

Imagine turning the pages of an atlas with a wave map for each sampling
time. One page shows all six locations at the same time. Follow a single
location from page to page and you have a **time series**, a sequence of
values in date order.

The orange marks show where the map and the time series coincide at
09:00 Coordinated Universal Time (UTC) on 15 February.

![The northern middle cell of the map and the fourth point on the time
series both show 2.31 m at 32 degrees south, 16 degrees east.
](figures/terminology-wave.png)

WAVERYS significant wave height at 09:00 UTC and the three-hourly record
at one grid cell on 15 February 2020.

A **coordinate** identifies a time or a place. An **index** gives its
position along an axis. On the map, 16°E is longitude number 2.

If we extend the map one column to the west, 16°E becomes the third
column. Selecting column 2 would now give us the wrong location. With
rzarr we can specify `lon = 16` and use the longitude values in the file
to find the right column.

## How often were locally generated waves higher than the swell?

A **field** records one quantity across places or times. A **dataset**
brings related fields together.

Local winds generate waves known as the *wind sea*. Swell can reach the
same site from a distant storm. The wave record includes separate height
estimates for the wind sea and the main swell, called the *primary
swell*. We can compare their heights at each sampling time.

## How does Zarr store the wave record?

The example comes in a Network Common Data Form (NetCDF) file. Zarr is
another way to store the same values. The difference you can control
here is how many times and places to keep together on disk.

A **chunked array** is an array divided into smaller rectangular pieces.
Each piece is a **chunk** that can be read separately. Here one chunk
contains one day of wave heights.

Suppose we often need a day of wave heights across the region. We can
store that day together. Eight sampling times at two latitudes and three
longitudes give 48 values per day for each field.

If we need only the first day, rzarr can read the first chunk of wave
heights and leave the other days on disk.

In rzarr a **store** is a directory of arrays and their descriptions. A
**group** organises related arrays within the store. The top level is
the **root group**.

Open the example file and write a temporary Zarr store. The `chunks`
argument gives the number of values along each dimension in the order
time, latitude and longitude.

If you already have a Zarr store, use its path as `p` and start with
`zarr_dataset(p)` below.

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`file`` ``<-`` `[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"waves"``)`\
`folder`` ``<-`` `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)`\
[`dir.create`](https://rdrr.io/r/base/files2.html)`(``folder``)`\
`p`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`\
`  ``file``, `[`file.path`](https://rdrr.io/r/base/file.path.html)`(``folder``, ``"waves.zarr"``)``,`\
`  format ``=`` ``3``, chunks ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``time ``=`` ``8``, lat ``=`` ``2``, lon ``=`` ``3``)`\
`)`

### What does the store look like on disk?

Open `waves.zarr` and you will see six folders and a file called
`zarr.json`. Three contain the coordinates (`time`, `lat` and `lon`).
Each of the other three contains one wave variable. In the diagram, a
slash at the end of a name marks a folder. We have expanded
`wave_height/` to show the files inside.

![The title and source in waves.nc go into waves.zarr/zarr.json. Each
coordinate and wave variable has a folder. Under wave_height, c/0/0/0
contains 15 February and c/1/0/0 contains 16 February.
](figures/terminology-directory.png)

Contents of waves.nc and the corresponding Zarr format 3 directory.
Selected paths show the first two days and the last day of the WAVERYS
record in 2020.

**`zarr.json`** is a text file. At the top level it records the dataset
title and source. In `wave_height/` it gives the array dimensions, chunk
sizes and units (metres).

Where are the wave heights for 15 February? Start in `wave_height/` and
open the `c/` folder. In this store, each file under `c/` contains one
chunk. The three numbers in `c/0/0/0` give the chunk position along
time, latitude and longitude, in that order. Zarr counts chunks from
zero, so the first day is in `c/0/0/0`.

The next day is in `c/1/0/0`. Only the first number changes because each
chunk covers the whole grid. With one file per day, the 31 days of wave
heights occupy 31 files.

Use [`list.files()`](https://rdrr.io/r/base/list.files.html) to inspect
the store from R. Set `recursive = TRUE` to include files in all the
folders below `c/`.

\
[`list.files`](https://rdrr.io/r/base/list.files.html)`(``p``)`

    ## [1] "lat"              "lon"              "swell_height"     "time"            
    ## [5] "wave_height"      "wind_wave_height" "zarr.json"

\
[`list.files`](https://rdrr.io/r/base/list.files.html)`(`[`file.path`](https://rdrr.io/r/base/file.path.html)`(``p``, ``"wave_height"``)``)`

    ## [1] "c"         "zarr.json"

\
`days`` ``<-`` `[`list.files`](https://rdrr.io/r/base/list.files.html)`(`[`file.path`](https://rdrr.io/r/base/file.path.html)`(``p``, ``"wave_height"``, ``"c"``)``, recursive ``=`` ``TRUE``)`\
[`length`](https://rdrr.io/r/base/length.html)`(``days``)`

    ## [1] 31

We can now retrieve the wave height marked in orange on the map. R
counts from one. The observation at 09:00 UTC on 15 February was the
fourth in time, at the first latitude and second longitude. Give these
positions to `start` and request one value along each dimension with
`count`.

\
[`zarr_read`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read.md)`(``p``, ``"wave_height"``, start ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``4``, ``1``, ``2``)``, count ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``1``, ``1``, ``1``)``)`

    ## , , 1
    ## 
    ##      [,1]
    ## [1,] 2.31

The result is 2.31 m. Although we requested a single value, rzarr reads
the chunk for 15 February to extract that measurement.

## Count the times when local waves were higher

We can express the comparison in R using the names of the two fields.
Each time the wind sea is higher, the comparison contributes one to the
count at that location.

\
`sea`` ``<-`` `[`zarr_dataset`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``p``)`\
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

At 32°S, 16°E the wind sea exceeded the primary swell at **56 of the 248
sampling times**. Several consecutive estimates may come from the same
storm.

A **delayed calculation** records what to do with the values. A
**reduction** summarises many values along an axis, such as the sum over
time at each site.

The line defining `higher` records the comparison. The next line,
[`zarr_reduce()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md),
runs the calculation and returns six counts. We can draw a map from the
six counts because each retains its latitude and longitude.

A **block** is the portion processed at one time. A chunk describes
storage. A block can cover part of a chunk or several chunks.

With six locations, both fields fit comfortably in memory. For a much
larger grid, the same expression saves you from writing a loop to read
matching portions of two fields, compare the values and keep a running
count. The memory required depends on the size of each block and the
result you keep.

## Where should the result go?

To **collect** a result is to load the values you requested and their
coordinates into R. The complete result must fit in memory.

You can calculate directly with a field from
[`zarr_dataset()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)
or
[`zarr_lazy()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md).
Print `higher` to check the dimensions of the combined fields. The
measurements stay on disk until you ask for a result.

Pass `higher` directly to whichever function gives you the result you
need.

![From one delayed comparison, reduce returns a map of counts to R,
compute writes a Zarr store and collect returns selected values to R.
](figures/terminology-results.png)

Alternative results of comparing wind sea and primary swell. The arrows
show three separate choices for the same delayed expression.

- **Summarise.**
  [`zarr_reduce()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)
  reads blocks into memory and updates the counts. The six counts and
  their coordinates are already in R. You can plot or tabulate the
  summary directly.
- **Save.** To keep each three-hourly comparison for a later analysis,
  pass `higher` directly to
  [`zarr_compute()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md).
  Each calculated block goes to a new Zarr store. The full result can
  exceed the available memory.
- **Collect.** Use
  [`zarr_collect()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)
  when you need selected values in R, perhaps to inspect a series, draw
  a graph or fit a model. With no selection, you get the full field.

For instance, the following call saves one or zero for every comparison.
You can reopen the saved field and continue calculating in blocks.

\
`saved`` ``<-`` `[`zarr_compute`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``higher``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``, name ``=`` ``"wind_sea_higher"``)`\
`flags`` ``<-`` `[`zarr_lazy`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``saved``, ``"wind_sea_higher"``)`\
`saved_counts`` ``<-`` `[`zarr_reduce`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)`(``flags``, along ``=`` ``"time"``, statistic ``=`` ``"sum"``)`\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`isTRUE`](https://rdrr.io/r/base/Logic.html)`(`[`all.equal`](https://rdrr.io/r/base/all.equal.html)`(``saved_counts``$``data``, ``counts``$``data``)``)``)`

## Select one site before making a table

A **selection** restricts the values you request. Use
[`zarr_sel()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)
for coordinates and
[`zarr_isel()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)
for positions, starting at one.

Choose the site by latitude and longitude. Then take the first eight
sampling times. These give us a day of comparisons and a day of
significant wave heights, a measure of the overall sea state.

\
`site`` ``<-`` `[`zarr_sel`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``sea``, lat ``=`` ``-``32``, lon ``=`` ``16``)`\
`day`` ``<-`` `[`zarr_isel`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``site``, time ``=`` ``1``:``8``)`

Both selections are still delayed. We can now inspect the eight
comparisons alongside the wave heights at that site.

\
`wind_higher`` ``<-`` ``day``$``wind_wave_height`` ``>`` ``day``$``swell_height`\
`height`` ``<-`` `[`zarr_collect`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``day``$``wave_height``)`\
[`dim`](https://rdrr.io/r/base/dim.html)`(``height``$``data``)`

    ## [1] 8 1 1

\
`samples`` ``<-`` `[`as.data.frame`](https://rdrr.io/r/base/as.data.frame.html)`(``height``)`\
`samples``$``wind_higher`` ``<-`` `[`as.vector`](https://rdrr.io/r/base/vector.html)`(`[`zarr_collect`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``wind_higher``)``$``data``)`\
`samples`

    ##                  time lat lon wave_height wind_higher
    ## 1 2020-02-15 00:00:00 -32  16        2.31           0
    ## 2 2020-02-15 03:00:00 -32  16        2.30           0
    ## 3 2020-02-15 06:00:00 -32  16        2.31           0
    ## 4 2020-02-15 09:00:00 -32  16        2.31           0
    ## 5 2020-02-15 12:00:00 -32  16        2.26           0
    ## 6 2020-02-15 15:00:00 -32  16        2.24           0
    ## 7 2020-02-15 18:00:00 -32  16        2.19           0
    ## 8 2020-02-15 21:00:00 -32  16        2.39           0

A **singleton dimension** has length one. A **tidy table** here has one
row per combination of coordinates and one column per variable.

The selected array has eight times, one latitude and one longitude.
Keeping the two spatial axes preserves the arrangement of the grid.

Selecting first gives us eight rows. Making a table of the whole archive
would repeat the same latitude and longitude at every time step. For a
large result, use
[`zarr_compute()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)
to save the values in blocks.

## How can I use the same data in Python and R?

A **labelled array** pairs values with dimension names and coordinates.
**xarray** is a Python library for working with labelled arrays. Its
name for one such array is `DataArray`.

In Python you can use xarray to select a site by latitude and longitude.
In R, rzarr uses the coordinates for the same purpose while the values
remain on disk.

For the eight estimates we brought into R, `height$data` contains an
ordinary R array and `height$coords` contains the coordinates.

![A NetCDF file and a Zarr store can represent the same wave field. In
Python the field can be an xarray DataArray. In R, rzarr supports
delayed fields and arrays in memory. ](figures/terminology-formats.png)

Two ways to store a wave field and two ways to represent the field
during analysis.

**Rank** counts the dimensions. **Shape** gives their lengths in order.

**Metadata** describe the data. An **attribute** is a named detail such
as the unit of wave height.

Use
[`zarr_info()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_info.md)
to inspect the complete wave field without loading the measurements. The
field has three dimensions and its shape is 248 times by 2 latitudes by
3 longitudes. Compare the shape of the whole field with the shape of one
chunk.

The coordinates identify the centre of each cell. A gridded estimate can
differ from a measurement at a nearby mooring.

\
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

We can retrieve the value marked in orange on the map by giving the time
and both coordinates. How would we find the same value by index?

\
`point`` ``<-`` `[`zarr_sel`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``site``$``wave_height``, time ``=`` ``"2020-02-15 09:00:00"``)`\
[`as.data.frame`](https://rdrr.io/r/base/as.data.frame.html)`(`[`zarr_collect`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``point``)``)`

    ##                  time lat lon wave_height
    ## 1 2020-02-15 09:00:00 -32  16        2.31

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

The fourth time, first latitude and second longitude give 2.31 m to two
decimal places. R counts from one. Python counts from zero.
**Zarr-Python** is the Python library for reading and writing Zarr. Both
[`zarr_read_variable()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)
and Zarr-Python follow the stored axis order for this array.

\
`# Load the full array here because the example is small.`\
`h`` ``<-`` `[`zarr_read_variable`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)`(``p``, ``"wave_height"``)``$``data`\
[`round`](https://rdrr.io/r/base/Round.html)`(``h``[``4``, ``1``, ``2``]``, ``2``)`

    ## [1] 2.31

The R package **ncdf4** reads NetCDF files directly. Check the order
before passing positions to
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

## How many values must we read for one map or one series?

The **chunk shape** gives the number of values along each axis of a
chunk. **Compression** reduces the space needed on disk. Decompressing a
chunk restores its values for calculation.

We stored a day of wave heights at all six sites in each chunk.
Retrieving just one estimate can require decompressing all 48 values.

What changes if we store two days at a single site in each chunk?
Compare the number of dark rectangles crossed by each coloured strip.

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
chunk. A **series layout** groups many dates and fewer locations.

The [31-year timing
comparison](https://ajsmit.github.io/rzarr-pages/articles/performance.md)
uses the terms *Zarr maps* and *Zarr series* for these choices.
**Rechunking** changes how the same estimates are grouped on disk.
**Regridding** changes the locations or areas represented and can change
the estimates themselves.

A **codec** converts values to stored bytes or back again. A **shard**
in Zarr format 3 groups several chunks in one storage object.

The storage space also depends on how well the values compress.
Zstandard is one compression option. If a large grid would create many
small files, grouping chunks in shards can reduce the file count.

## Stored codes and physical measurements

A **data type** describes how a number is represented. A float32 uses
four bytes and a float64 uses eight.

**Packing** represents physical values by codes, often integers.

An ordinary numeric R array needs eight bytes per value. A field stored
as float32 therefore needs twice as much space for the numbers when
loaded as R doubles, even before allowing for compression.

Use
[`zarr_read()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read.md)
to inspect the stored numbers. Use
[`zarr_read_variable()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)
for physical quantities such as metres or degrees Celsius.

A **fill value** is the value returned for an unwritten position. A
**missing value** marks an unavailable observation. A zero can also be a
real measurement.

The Climate and Forecast (CF) conventions describe how to convert stored
codes to measurements. Identify missing codes before multiplying by
`scale_factor` and adding `add_offset`.
[`zarr_read_variable()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)
applies the supported conversions.

Check the calendar as well. A model with twelve 30-day months includes
30 February. rzarr preserves such dates as text.

## Analyse several fields together

**Alignment** pairs measurements by matching the coordinate values along
shared dimensions.

Imagine subtracting two maps. The first starts in the north and the
second starts in the south. Pairing the first rows would compare
different places. We need to reverse the order of one map before
subtracting the values.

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

**Broadcasting** applies a value or a smaller array along a dimension
that it lacks. Here each site has one mean for all eight times.

What was the departure from the daily mean at 09:00? Average the eight
estimates at each site on 15 February. Subtract the resulting map
directly from the delayed field.

The subtraction stays delayed until we request the departures to check
against base R.

\
`first_day`` ``<-`` `[`zarr_isel`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``sea``$``wave_height``, time ``=`` ``1``:``8``)`\
`daily_mean`` ``<-`` `[`zarr_reduce`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)`(``first_day``, along ``=`` ``"time"``, statistic ``=`` ``"mean"``)`\
`anomaly`` ``<-`` ``first_day`` ``-`` ``daily_mean`\
`departure`` ``<-`` `[`zarr_collect`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``anomaly``)`\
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

## When is conversion worthwhile?

If you need one value from a NetCDF file,
[`ncdf4::ncvar_get()`](https://rdrr.io/pkg/ncdf4/man/ncvar_get.html) can
read a small section directly. Reading the entire file to create a
second copy would add work. If you repeatedly extract long records at a
few sites, the way the data are grouped on disk can change the time you
spend waiting for each request.

In the [31-year timing
comparison](https://ajsmit.github.io/rzarr-pages/articles/performance.md),
we retrieved daily sea-surface temperatures for 16 neighbouring cells
off western South Africa from 1991 to 2021. With chunks designed for
long time series, the median time across five reads was **9.2
milliseconds (ms) with rzarr** and **13.4 ms with ncdf4**. With chunks
designed for maps, the same Zarr read took **117.5 ms**. Changing the
chunk shape saved more time here than switching between the two formats.

Creating the Zarr series store from the original NetCDF maps took 20.5
seconds (median of three conversions). For a complete marine heatwave
analysis, the existing NetCDF series file gave the shortest median time.
The choice depends on the calculation you repeat and the files you
already have.

### How to interpret the timing and memory studies

**Elapsed time** runs from the start to the end of a task. **Peak
resident memory** is the most physical memory a process uses at any
point during a run.

When comparing two methods, check that both timings include the same
work. Opening a file and saving a map can take longer than calculating
the mean.

Repeated runs can be faster because the computer retains recently used
data in memory. This is called a **warm cache**.

A **process** is a running program, such as an R session. A **thread**
can perform part of the work within a process. A **tile** is a portion
of the data assigned to one task.

When a field exceeds available memory, process a block at a time. This
approach is called **out-of-core processing**.

For the Cape temperature map, we split the dates between two R sessions
and added their counts at each location. This is one way to **distribute
a calculation**. The sessions ran on one computer. Separate computers
would need access to the same files.

## How Zarr, xarray, NetCDF and R arrays represent wave heights

**Zarr-Python** reads and writes Zarr stores in Python. **ncdf4** reads
and writes NetCDF files in R. **Dask** can split calculations into tasks
that run in parallel.

Use the table to find the equivalent of a familiar R operation or to
check how another program represents the same wave field. The symbols
`a` and `h` denote wave height arrays. Scroll across the table on a
small screen.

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
| Chunks | Rectangular units of storage | Optional blocks for parallel calculation with Dask | NetCDF-4 can store chunks | Ordinary arrays reside in memory |
| Compression | Codecs per array | Set through the storage format when saving | Filters on chunked NetCDF-4 variables | Applied separately when saving |
| Missing data | Fill and missing codes can differ | Can mask codes and decode packed values on opening | `_FillValue` and `missing_value` attributes | `NA` or numeric `NaN` |
| Align two fields | Match coordinates in analysis software | Arithmetic normally keeps shared index labels | Match coordinates in analysis software | Arithmetic pairs positions |
| Broadcast a map | Use analysis software | By dimension name | Performed in analysis software | Use [`sweep()`](https://rdrr.io/r/base/sweep.html) with explicit axes |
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

## What changes when we add depth?

A measurement at the sea surface needs a time and a location. A
measurement below the surface also needs a depth. Together, time, depth,
latitude and longitude give four dimensions. Fix the first two
coordinates for a map, or fix time and location for a vertical profile.
The [water column
guide](https://ajsmit.github.io/rzarr-pages/articles/water-column.md)
compares temperature profiles and follows a line from offshore towards
the coast.

## Try the wave analysis

[Compare waves, swell and wind off western South
Africa](https://ajsmit.github.io/rzarr-pages/articles/rzarr.md) to find
the time of the highest waves and examine the swell at the same
location. The tutorial uses the same six grid cells and runs offline
with the example files.
