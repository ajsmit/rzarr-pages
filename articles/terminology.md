# Zarr terminology for working with environmental data

A wave map shows many locations at one instant. A wave record from a
mooring shows one location through time. Both are selections from the
same three-dimensional array. How the values are grouped on disk
determines how much data we must retrieve for each selection.

## From a file to a store

**NetCDF** (Network Common Data Form) and **Zarr** are formats for
multidimensional arrays. A NetCDF file can contain many variables. In
rzarr a **store** is a local directory containing Zarr arrays and their
descriptions. A **group** organises related arrays under a common path.
The top level is the root group.

Let’s convert the supplied WAVERYS reanalysis for six locations off
western South Africa. The record runs from 15 February to 16 March 2020
and contains eight measurements per day at each location.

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

## Describe a field

| Term | Meaning in the wave record |
|:---|:---|
| Variable or field | A quantity sampled across coordinates. Significant wave height is measured in metres. |
| Array | The values arranged along one or more dimensions. |
| Dimension or axis | One direction along which positions vary, here time, latitude or longitude. |
| Rank | The number of dimensions. The wave field has rank three. |
| Shape | The length of each axis in order, here 248 times by 2 latitudes by 3 longitudes. |
| Coordinate | A label at an axis position, such as 16 degrees east. |
| Index | An integer position. R starts at one, so longitude index 2 selects 16 degrees east. |
| Grid cell | A sampled spatial area identified here by its centre. A gridded estimate may differ from an observation at a mooring. |
| Dataset | A collection of related labelled fields. The wave dataset includes wind sea and primary swell. |
| Metadata | Information describing the array, including shape, units and the time origin. An attribute is a named item of metadata. |

\
`coords`` ``<-`` `[`zarr_coords`](https://ajsmit.github.io/rzarr-pages/reference/zarr_coords.md)`(``p``, ``"wave_height"``)`\
`coords``$``lon`

    ## [1] 15 16 17

\
`coords``$``time``[``1``:``3``]`

    ## [1] "2020-02-15 00:00:00 UTC" "2020-02-15 03:00:00 UTC"
    ## [3] "2020-02-15 06:00:00 UTC"

## How much data does one request touch?

A **chunk** is a rectangular group of values stored and usually
compressed together. A **chunk shape** specifies the number of values
along each axis. This example groups one day and all six locations in
each chunk. Requesting one value can require decompressing all 48 values
in the chunk.

![A rectangle with six site columns and sixteen time rows, divided into
two daily chunks. One site spans both chunks and a map spans one
row.](terminology_files/figure-html/chunk-example-1.png)

The first two days of the wave record. Each coloured cell represents one
three-hourly estimate. The horizontal line separates the two daily
chunks.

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

A **delayed calculation** records the operations and data sources.
[`zarr_collect()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)
loads the result into R.
[`zarr_compute()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)
writes a new store in blocks. A **reduction** summarises values along
selected axes. The following count removes the time axis and retains the
two spatial axes.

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
