# Edit an archive and summarise long series

A quality check can identify a few suspect observations in an otherwise
complete archive. Preserve a copy before making corrections. In the
example below each column is a station and each row represents one
sampling time.

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`p`` ``<-`` `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)`\
[`zarr_create`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create.md)`(``p``)`\
[`zarr_group`](https://ajsmit.github.io/rzarr-pages/reference/zarr_group.md)`(``p``, ``"survey"``, `[`list`](https://rdrr.io/r/base/list.html)`(``project ``=`` ``"Simulated measurements"``)``)`\
`key`` ``<-`` ``"survey/count"`\
[`zarr_create_array`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create_array.md)`(``p``, ``key``, `[`c`](https://rdrr.io/r/base/c.html)`(``6``, ``3``)``, `[`c`](https://rdrr.io/r/base/c.html)`(``2``, ``2``)``, dtype ``=`` ``"int32"``,`\
`                  dimensions ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"sample"``, ``"station"``)``, fill_value ``=`` ``-``1``)`\
[`zarr_write`](https://ajsmit.github.io/rzarr-pages/reference/zarr_write.md)`(``p``, ``key``, `[`matrix`](https://rdrr.io/r/base/matrix.html)`(``1``:``18``, ``6``)``)`\
[`zarr_consolidate`](https://ajsmit.github.io/rzarr-pages/reference/zarr_consolidate.md)`(``p``)`\
`backup`` ``<-`` `[`zarr_copy`](https://ajsmit.github.io/rzarr-pages/reference/zarr_copy.md)`(``p``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``)`

## Correct pairs of observations

For independent positions use `index`. Each selected sample is then
paired with each selected station. For two individual observations use a
matrix with two rows. Every replacement uses the units stored on disk.

\
`pairs`` ``<-`` `[`rbind`](https://rdrr.io/r/base/cbind.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``2``, ``1``)``, `[`c`](https://rdrr.io/r/base/c.html)`(``6``, ``3``)``)`\
[`zarr_select`](https://ajsmit.github.io/rzarr-pages/reference/zarr_select.md)`(``p``, ``key``, points ``=`` ``pairs``)`

    ## [1]  2 18

\
[`zarr_assign`](https://ajsmit.github.io/rzarr-pages/reference/zarr_assign.md)`(``p``, ``key``, `[`c`](https://rdrr.io/r/base/c.html)`(``3L``, ``16L``)``, points ``=`` ``pairs``)`\
[`zarr_assign`](https://ajsmit.github.io/rzarr-pages/reference/zarr_assign.md)`(``p``, ``key``, ``-``1L``, index ``=`` `[`list`](https://rdrr.io/r/base/list.html)`(``sample ``=`` ``4``)``)`\
[`zarr_select`](https://ajsmit.github.io/rzarr-pages/reference/zarr_select.md)`(``p``, ``key``, index ``=`` `[`list`](https://rdrr.io/r/base/list.html)`(``station ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``1``, ``3``)``)``)`

    ##      [,1] [,2]
    ## [1,]    1   13
    ## [2,]    3   14
    ## [3,]    3   15
    ## [4,]   -1   -1
    ## [5,]    5   17
    ## [6,]    6   16

\
[`zarr_select`](https://ajsmit.github.io/rzarr-pages/reference/zarr_select.md)`(``backup``, ``key``, points ``=`` ``pairs``)`

    ## [1]  2 18

A logical mask is convenient when the array fits in memory. A repeated
position takes its final replacement. Keep a record of the correction in
the attributes.

\
`flagged`` ``<-`` `[`zarr_read`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read.md)`(``p``, ``key``)`` ``==`` ``-``1`\
[`zarr_assign`](https://ajsmit.github.io/rzarr-pages/reference/zarr_assign.md)`(``p``, ``key``, `[`c`](https://rdrr.io/r/base/c.html)`(``4L``, ``10L``, ``16L``)``, mask ``=`` ``flagged``)`\
[`zarr_set_attrs`](https://ajsmit.github.io/rzarr-pages/reference/zarr_set_attrs.md)`(``p``, ``key``, `[`list`](https://rdrr.io/r/base/list.html)`(``history ``=`` ``"Sample 4 checked against field notes"``)``)`

## Summarise complete series

Summarising over the sample axis gives one mean per station. The block
limit must accommodate the six values for at least one station. If a
fill code remains in your data, exclude the code before calculating the
mean.

\
`station_mean`` ``<-`` `[`zarr_apply`](https://ajsmit.github.io/rzarr-pages/reference/zarr_apply.md)`(``p``, ``key``, ``function``(``x``)`` `[`mean`](https://rdrr.io/r/base/mean.html)`(``x``[``x`` ``!=`` ``-``1``]``)``,`\
`                           along ``=`` ``"sample"``, block_cells ``=`` ``6``)`\
`station_mean`

    ## [1]  3.666667  9.500000 15.166667

\
`parts`` ``<-`` `[`zarr_apply`](https://ajsmit.github.io/rzarr-pages/reference/zarr_apply.md)`(``p``, ``key``, ``function``(``x``)`` `[`c`](https://rdrr.io/r/base/c.html)`(``sum ``=`` `[`sum`](https://rdrr.io/r/base/sum.html)`(``x``)``, n ``=`` `[`length`](https://rdrr.io/r/base/length.html)`(``x``)``)``)`\
`totals`` ``<-`` `[`Reduce`](https://rdrr.io/r/base/funprog.html)`(``` `+` ```, ``parts``)`\
`totals``[``"sum"``]`` ``/`` ``totals``[``"n"``]`

    ##      sum 
    ## 9.444444

A chunk along the edge can contain fewer measurements than an interior
chunk. Combining sums and counts gives each observation the same weight.
The chunk results above assume complete data after correction.

## Change storage and extent

For repeated station queries, put a complete series in each chunk of a
standalone copy. Its root is an array, so the name argument is empty.

\
`series`` ``<-`` `[`zarr_rechunk`](https://ajsmit.github.io/rzarr-pages/reference/zarr_copy.md)`(``p``, ``key``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``, chunks ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``6``, ``1``)``)`\
[`zarr_read`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read.md)`(``series``, count ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``6``, ``1``)``)`

    ##      [,1]
    ## [1,]    1
    ## [2,]    3
    ## [3,]    3
    ## [4,]    4
    ## [5,]    5
    ## [6,]    6

\
[`zarr_append`](https://ajsmit.github.io/rzarr-pages/reference/zarr_append.md)`(``p``, ``key``, `[`matrix`](https://rdrr.io/r/base/matrix.html)`(``19``:``21``, ``1``)``, along ``=`` ``"sample"``, expected_length ``=`` ``6``)`\
[`zarr_resize`](https://ajsmit.github.io/rzarr-pages/reference/zarr_resize.md)`(``p``, ``key``, `[`c`](https://rdrr.io/r/base/c.html)`(``6``, ``3``)``, shrink ``=`` ``TRUE``)`\
[`zarr_info`](https://ajsmit.github.io/rzarr-pages/reference/zarr_info.md)`(``p``, ``key``)``$``shape`

    ## [1] 6 3

\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``p``, ``backup``, ``series``)``, recursive ``=`` ``TRUE``)`

Shrinking removes whole chunks outside the new extent. Regrowth may
reveal values in retained boundary chunks. For a time axis shared by
several measurements, extend the coordinate and all affected fields
together with
[`zarr_append_dataset()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_append_dataset.md).
Check the current length before retrying an append.

Run a single writer and finish active reads before updating the store.
For coordinated changes, rzarr prepares the affected files in a
temporary directory. Following an interruption, the next rzarr access
completes any committed update. Keep the recovery directory intact.
Ordinary rectangular writes update chunks directly, so a backup remains
useful.

## Complex data and compression

The two components of a complex observation can represent the real and
imaginary parts of a Fourier coefficient. Format 3 supports a
configurable sequence of byte compressors. A single compressor usually
suffices.

\
`p`` ``<-`` `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)`\
[`zarr_create`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create.md)`(``p``)`\
`gzip`` ``<-`` `[`list`](https://rdrr.io/r/base/list.html)`(``name ``=`` ``"gzip"``, configuration ``=`` `[`list`](https://rdrr.io/r/base/list.html)`(``level ``=`` ``3L``)``)`\
[`zarr_create_array`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create_array.md)`(``p``, ``"amplitude"``, ``4``, ``2``, ``"complex64"``, codecs ``=`` `[`list`](https://rdrr.io/r/base/list.html)`(``gzip``)``)`\
[`zarr_write`](https://ajsmit.github.io/rzarr-pages/reference/zarr_write.md)`(``p``, ``"amplitude"``, `[`c`](https://rdrr.io/r/base/c.html)`(``1``+``2i``, ``3``-``4i``)``)`\
[`Mod`](https://rdrr.io/r/base/complex.html)`(`[`zarr_read`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read.md)`(``p``, ``"amplitude"``)``)`

    ## [1] 2.236068 5.000000 0.000000 0.000000

\
`if`` ``(``utils``::`[`compareVersion`](https://rdrr.io/r/utils/compareVersion.html)`(`[`zarr_backend`](https://ajsmit.github.io/rzarr-pages/reference/zarr_backend.md)`(``)``$``gdal``, ``"3.13"``)`` ``>=`` ``0``)`` ``{`\
`  `[`zarr_create_array`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create_array.md)`(``p``, ``"tiles"``, `[`c`](https://rdrr.io/r/base/c.html)`(``64``, ``64``)``, `[`c`](https://rdrr.io/r/base/c.html)`(``8``, ``8``)``, shards ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``32``, ``32``)``)`\
`  `[`zarr_info`](https://ajsmit.github.io/rzarr-pages/reference/zarr_info.md)`(``p``, ``"tiles"``)``$``inner_chunks`\
`}`\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(``p``, recursive ``=`` ``TRUE``)`

A shard groups several compressed chunks into one file. Here each shard
contains four chunks along each axis. Choose inner chunks for the
regions you expect to select and an outer shape that limits the file
count. In rzarr, `chunks` in the returned metadata gives the outer shape
for sharded arrays. The inner shape appears in `inner_chunks`.
