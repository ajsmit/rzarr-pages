# Using rzarr and Zarr-Python side by side

A temperature archive written in Python can be opened directly from R.
Both interfaces address arrays by their path within a group and preserve
the meaning of the stored axes. The main differences concern how to
specify positions, how the two languages represent values in memory, and
how to keep several arrays aligned when an archive grows. The examples
below use rzarr 2.1.0 and Zarr-Python 3.4.2 on local directories. The R
examples require GDAL. You can run the Python examples separately with
Zarr-Python and NumPy.

## Create and inspect a store

In the tables, `p` is a directory path, `g` is a Python group and `a` is
a Python array. R functions accept a path or a reusable `zarr_open(p)`
object. Release cached arrays with
[`zarr_close()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open.md).
Python opens the group or array once and then provides methods on that
object.

| Operation | R | Python |
|:---|:---|:---|
| Create a new root group | `zarr_create(p, format = 3, attributes = list(...))` | `g = zarr.open_group(p, mode="w-", zarr_format=3, attributes={...})` |
| Open an existing group for inspection | Pass `p` to [`zarr_info()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_info.md) or [`zarr_list()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_list.md) | `g = zarr.open_group(p, mode="r")` |
| Add a group | `zarr_group(p, "ocean", attributes = list(...))` | `g.create_group("ocean", attributes={...})` |
| List members below a group | `zarr_list(p, name = "ocean", recursive = TRUE)` | `g["ocean"].members(max_depth=None)` |
| Create a two-dimensional array | `zarr_create_array(p, "sst", shape, chunks, dtype, dimensions, attributes, fill_value)` | `g.create_array("sst", shape=..., chunks=..., dtype=..., dimension_names=..., attributes=..., fill_value=...)` |
| Choose format 3 compression | `compression = "zstd", level = 3` in [`zarr_create_array()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create_array.md) | `compressors=[zarr.codecs.ZstdCodec(level=3)]` in `create_array()` |
| Group chunks into shards | `chunks = c(2, 2), shards = c(4, 4)` with GDAL 3.13 | `chunks=(2, 2), shards=(4, 4)` |
| Inspect an array | `zarr_info(p, "sst")` returns a list including `shape`, `chunks`, `dtype` and `attributes` | `a = g["sst"]`, then inspect `a.shape`, `a.chunks`, `a.dtype`, `a.attrs` and `a.metadata` |

A chunk is the portion of an array compressed together on disk. Use the
same shape and chunk lengths in both languages. In format 3, dimension
names belong to the array metadata. In format 2, rzarr writes the xarray
attribute `_ARRAY_DIMENSIONS`. A Python application creating a format 2
array can set that attribute explicitly.

The examples create four days of measurements from three stations. Row
two contains 4, 5 and 6. Filling the R matrix by row gives both examples
the same values at the same coordinates.

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`p`` ``<-`` `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``"stations-"``)`\
[`zarr_create`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create.md)`(``p``, format ``=`` ``3``)`\
[`zarr_create_array`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create_array.md)`(``p``, ``"sst"``, shape ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``4``, ``3``)``, chunks ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``3``, ``2``)``,`\
`                  dtype ``=`` ``"float32"``, dimensions ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"day"``, ``"station"``)``,`\
`                  attributes ``=`` `[`list`](https://rdrr.io/r/base/list.html)`(``units ``=`` ``"degree_Celsius"``)``,`\
`                  compression ``=`` ``"zstd"``, level ``=`` ``3``)`\
[`zarr_write`](https://ajsmit.github.io/rzarr-pages/reference/zarr_write.md)`(``p``, ``"sst"``, `[`matrix`](https://rdrr.io/r/base/matrix.html)`(``1``:``12``, nrow ``=`` ``4``, byrow ``=`` ``TRUE``)``)`\
[`zarr_info`](https://ajsmit.github.io/rzarr-pages/reference/zarr_info.md)`(``p``, ``"sst"``)``$``dimensions`

    ## [1] "day"     "station"

``` python
from pathlib import Path
from tempfile import TemporaryDirectory
import numpy as np
import zarr

work = TemporaryDirectory()
p = Path(work.name) / "stations.zarr"
g = zarr.open_group(p, mode="w-", zarr_format=3)
a = g.create_array("sst", shape=(4, 3), chunks=(3, 2), dtype="float32",
                   dimension_names=("day", "station"),
                   attributes={"units": "degree_Celsius"},
                   compressors=[zarr.codecs.ZstdCodec(level=3)])
a[:] = np.arange(1, 13).reshape(4, 3)
assert a[1, :].tolist() == [4, 5, 6]
```

## Select observations

R positions start at one. Python positions start at zero and a slice
excludes its stop position. In rzarr, `count` is the number of returned
samples on each axis. It has the same meaning when `step` exceeds one. A
block read retains all axes, including axes of length one. In Python,
use a slice such as `1:2` to retain an axis when selecting one position.

| Selection | R | Python |
|:---|:---|:---|
| Whole array | `zarr_read(p, "sst")` | `a[:]` |
| Rows 2 and 4, first two stations | `zarr_read(p, "sst", start = c(2, 1), count = c(2, 2), step = c(2, 1))` | `a[1:4:2, 0:2]` |
| Reverse row order | `zarr_read(p, "sst", step = c(-1, 1))` | `a[:][::-1, :]` reverses the array in memory |
| Every combination of specified rows and columns | `zarr_select(p, "sst", index = list(c(4, 2), c(3, 1)))` | `a.oindex[[3, 1], [2, 0]]` |
| Two paired row and station positions | `zarr_select(p, "sst", points = rbind(c(2, 3), c(4, 1)))` | `a.vindex[[1, 3], [2, 0]]` |
| Values at true positions of a logical array | `zarr_select(p, "sst", mask = keep)` | `a.vindex[keep]` with a NumPy Boolean array |
| Replace two paired cells | `zarr_assign(p, "sst", 0, points = pairs)` | `a.vindex[[1, 3], [2, 0]] = 0` |
| Write rows 2 and 4 at station 1 | `zarr_write(p, "sst", matrix(c(4, 10), 2), start = c(2, 1), step = c(2, 1))` | `a[1:4:2, 0] = [4, 10]` |

Choose independent indices to obtain a rectangular array, even when
positions are irregular. Choose pairs to obtain one value per
observation, in the original order. Both methods retain repeated
positions. With a full-array mask, R traverses the first axis fastest
and NumPy traverses the last axis fastest. Specify pairs when the order
of a cross-language result is important. Use
[`zarr_assign()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_assign.md)
for irregular replacements and
[`zarr_write()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_write.md)
for regular blocks or strides. [Zarr-Python array
indexing](https://zarr.readthedocs.io/en/stable/user-guide/arrays/)

\
[`zarr_select`](https://ajsmit.github.io/rzarr-pages/reference/zarr_select.md)`(``p``, ``"sst"``, index ``=`` `[`list`](https://rdrr.io/r/base/list.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``4``, ``2``)``, `[`c`](https://rdrr.io/r/base/c.html)`(``3``, ``1``)``)``)`

    ##      [,1] [,2]
    ## [1,]   12   10
    ## [2,]    6    4

\
`pairs`` ``<-`` `[`rbind`](https://rdrr.io/r/base/cbind.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``2``, ``3``)``, `[`c`](https://rdrr.io/r/base/c.html)`(``4``, ``1``)``)`\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`identical`](https://rdrr.io/r/base/identical.html)`(`[`zarr_select`](https://ajsmit.github.io/rzarr-pages/reference/zarr_select.md)`(``p``, ``"sst"``, points ``=`` ``pairs``)``, `[`c`](https://rdrr.io/r/base/c.html)`(``6``, ``10``)``)``)`

``` python
assert a.oindex[[3, 1], [2, 0]].tolist() == [[12, 10], [6, 4]]
assert a.vindex[[1, 3], [2, 0]].tolist() == [6, 10]
```

## Extend an archive and edit metadata

| Operation | R | Python |
|:---|:---|:---|
| Append rows to one array | `zarr_append(p, "sst", value, along = "day", expected_length = 4)` | `a.append(data, axis=0)` |
| Append measurements and dates together | `zarr_append(p, c("day", "sst"), list(days, value), along = "day")` | Separate calls to each array’s [`append()`](https://rdrr.io/r/base/append.html) require coordination by the application |
| Change an extent | `zarr_resize(p, "sst", shape = c(8, 3))` | `a.resize(new_shape=(8, 3))` |
| Add, replace or remove attributes | `zarr_set_attrs(p, "sst", attributes = list(units = "K"), remove = "note")` | `a.attrs.update({"units": "K"})` and `del a.attrs["note"]` for an existing key |
| Collect group metadata | `zarr_consolidate(p, name = "")` | `zarr.consolidate_metadata(p)` |

Both append calls preserve earlier observations, including observations
in the partially filled last chunk. rzarr can check the expected axis
length before appending. If a caller retries after a successful append,
the old expected length prevents duplicate observations. For several
arrays, rzarr prepares their updates together and refreshes existing
consolidated metadata. After a process interruption, the next rzarr
access finishes publishing a committed update. Schedule updates while
other applications and readers are idle. This recovery procedure covers
archive edits. An ordinary
[`zarr_write()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_write.md)
changes chunks directly.

Both packages can shrink an array. In rzarr, set `shrink = TRUE` to
permit deletion of whole chunks beyond the new boundary. An extent
change affects one array, so use a coordinated append when dates and
measurements must grow together. Consolidate after creating the group
hierarchy. Format 3 inline consolidation is an experimental convention.
[Zarr-Python consolidated
metadata](https://zarr.readthedocs.io/en/stable/user-guide/consolidated_metadata/)

\
`next_days`` ``<-`` `[`matrix`](https://rdrr.io/r/base/matrix.html)`(``13``:``18``, nrow ``=`` ``2``, byrow ``=`` ``TRUE``)`\
[`zarr_append`](https://ajsmit.github.io/rzarr-pages/reference/zarr_append.md)`(``p``, ``"sst"``, ``next_days``, along ``=`` ``"day"``, expected_length ``=`` ``4``)`\
[`zarr_set_attrs`](https://ajsmit.github.io/rzarr-pages/reference/zarr_set_attrs.md)`(``p``, ``"sst"``, attributes ``=`` `[`list`](https://rdrr.io/r/base/list.html)`(``instrument ``=`` ``"thermistor"``)``)`\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`zarr_info`](https://ajsmit.github.io/rzarr-pages/reference/zarr_info.md)`(``p``, ``"sst"``)``$``shape`` ``==`` `[`c`](https://rdrr.io/r/base/c.html)`(``6``, ``3``)``)`\
[`zarr_read`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read.md)`(``p``, ``"sst"``, start ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``4``, ``1``)``, count ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``3``, ``3``)``)`

    ##      [,1] [,2] [,3]
    ## [1,]   10   11   12
    ## [2,]   13   14   15
    ## [3,]   16   17   18

\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(``p``, recursive ``=`` ``TRUE``)`

``` python
a.append(np.arange(13, 19).reshape(2, 3), axis=0)
a.attrs.update({"instrument": "thermistor"})
assert a.shape == (6, 3)
assert a[3:6, :].tolist() == [[10, 11, 12], [13, 14, 15], [16, 17, 18]]
work.cleanup()
```

## Change the layout and summarise the data

| Task | R | Python |
|:---|:---|:---|
| Copy a local group | `zarr_copy(p, destination, name = "ocean")` | `shutil.copytree(Path(p) / "ocean", destination)` for a directory without active writers |
| Change chunk lengths | `zarr_rechunk(p, "sst", destination, chunks = c(6, 1))` | Create a new array with `chunks=(6, 1)` and copy data in slices |
| Summarise each station | `zarr_apply(p, "sst", mean, along = "day")` | `a[:].mean(axis=0)` with NumPy when the array fits in memory |

The R copy becomes a standalone group or array. To keep separate
coordinates alongside measurements, copy their parent group. For named
selections and NetCDF exchange, see
[`vignette("xarray", package = "rzarr")`](https://ajsmit.github.io/rzarr-pages/articles/xarray.md).

## Storage values and daily temperatures

A raw Zarr read returns the stored numbers, including fill codes and
packed integers. NumPy retains the array’s integer type. In R, rzarr
normally returns doubles for numeric arrays. To preserve the full range
of a 64-bit integer, pass `int64 = "character"` to
[`zarr_read()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read.md)
or
[`zarr_select()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_select.md).
Write exact identifiers back as decimal strings. rzarr creates regular
chunks with the compressors available in GDAL. Both packages support
complex arrays, selected updates and ordered compression. Shard creation
in rzarr requires GDAL 3.13 or later. Zarr-Python supports additional
data types and third-party codecs. [GDAL Zarr
driver](https://gdal.org/en/stable/drivers/raster/zarr.html)

The daily-temperature functions apply Climate and Forecast (CF) metadata
and check the grid before analysis. These operations are above the array
interface in either language. In Python, xarray associates values with
labelled coordinates and decodes CF metadata.

| Analysis | R | Python workflow |
|:---|:---|:---|
| Decode a daily tile | `zarr_read_temperature(store, variable, axes = axes, ...)` with named `axes`, `date_range`, `lon_range` or `lat_range` | `ds = xarray.open_zarr(store, decode_cf=True)`, followed by coordinate selection, axis ordering and unit checks |
| Extract time series for paired cells | `zarr_read_stations(store, cells, date_range = dates)` | Pass latitude and longitude indexers with a shared station dimension to xarray’s `isel()` |
| Append daily Celsius fields | `zarr_append_temperature(store, dates, temp, lat, lon, extra = list())` | Validate dates, coordinates, units and encoding, then update all affected arrays. xarray also provides `Dataset.to_zarr(..., append_dim="time")` |
| Export or detect events | `zarr_to_netcdf(store, file, block_cells = ...)` or `zarr_detect(store, name, climatologyPeriod, ...)` | Export the decoded and aligned dataset with xarray’s `to_netcdf()`. The event definitions in this workflow come from heatwave3 |

Here a single call extracts a week of temperatures for two stations. The
matrix retains the requested station order, even when latitude decreases
along the stored axis. The dates and geographic coordinates accompany
the matrix.

\
`store`` ``<-`` `[`zarr_example`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example.md)`(``)`\
`sites`` ``<-`` `[`rbind`](https://rdrr.io/r/base/cbind.html)`(``inshore ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``1``, ``1``)``, offshore ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``1``, ``3``)``)`\
`week`` ``<-`` `[`zarr_read_stations`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_stations.md)`(``store``, ``sites``, date_range ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"2000-01-01"``, ``"2000-01-07"``)``)`\
`week``$``stations`

    ##    station lat_index lon_index lat lon
    ## 1  inshore         1         1 -31  16
    ## 2 offshore         1         3 -31  18

\
[`head`](https://rdrr.io/r/utils/head.html)`(``week``$``temp``)`

    ##      inshore offshore
    ## [1,]   18.74    18.97
    ## [2,]   18.78    18.85
    ## [3,]   18.76    18.75
    ## [4,]   18.69    18.69
    ## [5,]   18.58    18.68
    ## [6,]   18.46    18.74

\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(``store``, recursive ``=`` ``TRUE``)`

See
[`vignette("heatwave3", package = "rzarr")`](https://ajsmit.github.io/rzarr-pages/articles/heatwave3.md)
for complete-event detection and daily classification. The installed
function reference includes the supported calendars, missing-value rules
and arguments for each interface.

## Compare grids

| Analysis | R | Python workflow |
|:---|:---|:---|
| Linear interpolation | `zarr_regrid(x, lon, lat, workers = 2)` | `field.interp(lon=lon, lat=lat, method="linear")` in xarray |
| Weight a complete map | `weighted.mean(values, zarr_cell_area(lon, lat))` | `field.weighted(area).mean(("lat", "lon"), skipna=False)` with cell areas in an xarray DataArray |
| Locate projected stations | `zarr_remap(x, east, north, target_crs = "EPSG:32733", max_km = 4)` | Transform centres with pyproj, convert to unit vectors, then query a SciPy spatial tree and reject distant matches |
