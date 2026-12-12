# Working with local Zarr arrays

A Zarr group can hold coordinate arrays, measured values and nested
groups. Each array has its own dimensions, data type and chunk shape.
Reads can cover part of an array. The backend decompresses the chunks
that overlap the requested block.

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`available`` ``<-`` `[`zarr_available`](https://ajsmit.github.io/rzarr-pages/reference/zarr_available.md)`(``)`

## Inspect the GDAL backend

The linked GDAL library supplies the Zarr driver. Check its version and
compression methods before opening a store from another system. AfrOCE’s
OSTIA data use Blosc with LZ4. NetCDF export also uses the R package
ncdf4.

\
[`zarr_backend`](https://ajsmit.github.io/rzarr-pages/reference/zarr_backend.md)`(``)`

    ## $blosc_codecs
    ## [1] "blosclz" "lz4"     "lz4hc"   "snappy"  "zlib"    "zstd"   
    ## 
    ## $driver
    ## [1] "Zarr"
    ## 
    ## $gdal
    ## [1] "3.12.3"
    ## 
    ## $compressors
    ## [1] "blosc" "zlib"  "gzip"  "lzma"  "zstd"  "lz4"

## Inspect a Python-created store

The example contains daily simulated temperatures on two latitudes and
three longitudes. xarray wrote the temperature as packed 16-bit integers
in format 2. The `time` coordinate includes 29 February 2000.

\
`example`` ``<-`` `[`zarr_example`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example.md)`(``)`\
[`zarr_list`](https://ajsmit.github.io/rzarr-pages/reference/zarr_list.md)`(``example``)`

    ##                      name  type
    ## 1                     lat array
    ## 2                     lon array
    ## 3 sea_surface_temperature array
    ## 4                    time array

\
[`zarr_info`](https://ajsmit.github.io/rzarr-pages/reference/zarr_info.md)`(``example``, ``"sea_surface_temperature"``)`

    ## $format
    ## [1] 2
    ## 
    ## $attributes
    ## $attributes$units
    ## [1] "degree_Celsius"
    ## 
    ## $attributes$scale_factor
    ## [1] 0.01
    ## 
    ## $attributes$`_ARRAY_DIMENSIONS`
    ## $attributes$`_ARRAY_DIMENSIONS`[[1]]
    ## [1] "time"
    ## 
    ## $attributes$`_ARRAY_DIMENSIONS`[[2]]
    ## [1] "lat"
    ## 
    ## $attributes$`_ARRAY_DIMENSIONS`[[3]]
    ## [1] "lon"
    ## 
    ## 
    ## 
    ## $type
    ## [1] "array"
    ## 
    ## $shape
    ## [1] 1461    2    3
    ## 
    ## $dtype
    ## [1] "int16"
    ## 
    ## $chunks
    ## [1] 201   2   3
    ## 
    ## $inner_chunks
    ## NULL
    ## 
    ## $dimensions
    ## [1] "time" "lat"  "lon" 
    ## 
    ## $fill_value
    ## [1] -32768
    ## 
    ## $codecs
    ## $codecs[[1]]
    ## $codecs[[1]]$id
    ## [1] "blosc"
    ## 
    ## $codecs[[1]]$cname
    ## [1] "lz4"
    ## 
    ## $codecs[[1]]$clevel
    ## [1] 5
    ## 
    ## $codecs[[1]]$shuffle
    ## [1] 1
    ## 
    ## $codecs[[1]]$blocksize
    ## [1] 0

\
[`zarr_read`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read.md)`(``example``, ``"sea_surface_temperature"``, start ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``59``, ``1``, ``1``)``,`\
`          count ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``3``, ``1``, ``1``)``)`

    ## , , 1
    ## 
    ##      [,1]
    ## [1,] 1745
    ## [2,] 1735
    ## [3,] 1731

Array positions start at one. Here, the first position refers to time,
and the two spatial dimensions retain length one. Low-level reads
preserve the raw fill code and packing. Use
[`zarr_read_temperature()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_temperature.md)
when an analysis requires dates and physical temperatures.

## Create and update an array

Choose format 2 when another application requires that storage format.
Format 3 stores dimension names as array metadata. In format 2, rzarr
uses the xarray convention for dimension names.

\
`path`` ``<-`` `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)`\
[`zarr_create`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create.md)`(``path``, format ``=`` ``3``, attributes ``=`` `[`list`](https://rdrr.io/r/base/list.html)`(``title ``=`` ``"Example grid"``)``)`\
[`zarr_group`](https://ajsmit.github.io/rzarr-pages/reference/zarr_group.md)`(``path``, ``"surface"``)`\
[`zarr_create_array`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create_array.md)`(``path``, ``"surface/sst"``, shape ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``2``, ``3``)``, chunks ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``1``, ``3``)``,`\
`                  dtype ``=`` ``"float32"``, dimensions ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"lat"``, ``"lon"``)``,`\
`                  attributes ``=`` `[`list`](https://rdrr.io/r/base/list.html)`(``units ``=`` ``"degree_Celsius"``)``,`\
`                  fill_value ``=`` ``NaN``, compression ``=`` ``"zstd"``)`\
[`zarr_write`](https://ajsmit.github.io/rzarr-pages/reference/zarr_write.md)`(``path``, ``"surface/sst"``, `[`matrix`](https://rdrr.io/r/base/matrix.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``16``, ``17``, ``18``)``, nrow ``=`` ``1``)``,`\
`           start ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``2``, ``1``)``)`\
[`zarr_read`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read.md)`(``path``, ``"surface/sst"``)`

    ##      [,1] [,2] [,3]
    ## [1,]  NaN  NaN  NaN
    ## [2,]   16   17   18

The first row retains the fill value. The second contains the three
supplied temperatures. Axis positions have the same meaning in R and
Python even though the two languages typically store arrays in different
memory orders.

## Data types and editing

Integer reads use R doubles to accommodate unsigned values and larger
signed values. rzarr checks the exact integer range before conversion.
Use `int64 = "character"` to retain the full range of signed and
unsigned 64-bit integers as decimal strings. Character input preserves
exact identifiers on writing. Numeric integer writes reject fractions,
missing values and values outside the destination range. Floating-point
writes retain missing values as NaN and round finite values to the
destination precision. Variable-length UTF-8 arrays use length-prefixed
strings with uncompressed, Zstandard, Blosc, gzip or zlib chunks. For
numeric arrays, codec support depends on the linked GDAL version and
build. Complex numbers, structured records and arbitrary Python objects
require another interface.

Array creation uses a new node name. Once the group structure is
complete, use
[`zarr_consolidate()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_consolidate.md)
to collect the metadata. You can still append observations, edit
attributes and write existing chunks in a consolidated group. An
interrupted ordinary block write may update only part of the selected
region. For an append, rzarr stages the affected chunks and metadata
together. The next rzarr access finishes publication after a process
interruption. Schedule all updates separately from other readers and
writers.

\
[`zarr_append`](https://ajsmit.github.io/rzarr-pages/reference/zarr_append.md)`(``path``, ``"surface/sst"``, `[`matrix`](https://rdrr.io/r/base/matrix.html)`(``19``:``21``, nrow ``=`` ``1``)``, along ``=`` ``"lat"``,`\
`            expected_length ``=`` ``2``)`\
[`zarr_select`](https://ajsmit.github.io/rzarr-pages/reference/zarr_select.md)`(``path``, ``"surface/sst"``, points ``=`` `[`rbind`](https://rdrr.io/r/base/cbind.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``3``, ``3``)``, `[`c`](https://rdrr.io/r/base/c.html)`(``2``, ``1``)``)``)`

    ## [1] 21 16

See
[`vignette("r-and-python", package = "rzarr")`](https://ajsmit.github.io/rzarr-pages/articles/r-and-python.md)
for equivalent selection and append calls in both languages.

\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``example``, ``path``)``, recursive ``=`` ``TRUE``)`
