# Coordinates, scientific variables and tidy tables

A station record, a depth profile and a time series of maps have
different dimensions. rzarr uses the names of the dimensions to match
each variable to its coordinates. The small constructed example uses
oxygen and salinity at three depths. We store the axes in opposite
orders to show how to align both variables in R.

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`path`` ``<-`` `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)`\
[`zarr_create`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create.md)`(``path``)`\
`p`` ``<-`` `[`zarr_open`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open.md)`(``path``)`\
[`zarr_create_array`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create_array.md)`(``p``, ``"depth"``, ``3``, dimensions ``=`` ``"depth"``,`\
`                  attributes ``=`` `[`list`](https://rdrr.io/r/base/list.html)`(``units ``=`` ``"m"``, positive ``=`` ``"down"``)``)`\
[`zarr_create_array`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create_array.md)`(``p``, ``"time"``, ``2``, dimensions ``=`` ``"time"``,`\
`                  attributes ``=`` `[`list`](https://rdrr.io/r/base/list.html)`(``units ``=`` ``"hours since 2020-02-29"``)``)`\
[`zarr_write`](https://ajsmit.github.io/rzarr-pages/reference/zarr_write.md)`(``p``, ``"depth"``, `[`c`](https://rdrr.io/r/base/c.html)`(``0``, ``10``, ``50``)``)`\
[`zarr_write`](https://ajsmit.github.io/rzarr-pages/reference/zarr_write.md)`(``p``, ``"time"``, `[`c`](https://rdrr.io/r/base/c.html)`(``0``, ``6``)``)`\
[`zarr_create_array`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create_array.md)`(``p``, ``"oxygen"``, `[`c`](https://rdrr.io/r/base/c.html)`(``2``, ``3``)``, dimensions ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"time"``, ``"depth"``)``,`\
`                  attributes ``=`` `[`list`](https://rdrr.io/r/base/list.html)`(``units ``=`` ``"mg L-1"``)``)`\
[`zarr_create_array`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create_array.md)`(``p``, ``"salinity"``, `[`c`](https://rdrr.io/r/base/c.html)`(``3``, ``2``)``, dimensions ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"depth"``, ``"time"``)``,`\
`                  attributes ``=`` `[`list`](https://rdrr.io/r/base/list.html)`(``units ``=`` ``"1e-3"``)``)`\
[`zarr_write`](https://ajsmit.github.io/rzarr-pages/reference/zarr_write.md)`(``p``, ``"oxygen"``, `[`matrix`](https://rdrr.io/r/base/matrix.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``8``, ``7.9``, ``7``, ``7.1``, ``5``, ``5.2``)``, nrow ``=`` ``2``)``)`\
[`zarr_write`](https://ajsmit.github.io/rzarr-pages/reference/zarr_write.md)`(``p``, ``"salinity"``, `[`matrix`](https://rdrr.io/r/base/matrix.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``34``, ``34.2``, ``34.8``, ``34``, ``34.3``, ``34.9``)``, nrow ``=`` ``3``)``)`\
[`zarr_variables`](https://ajsmit.github.io/rzarr-pages/reference/zarr_variables.md)`(``p``)`

    ##       name   dtype                  units  dimensions shape chunks
    ## 1    depth float64                      m       depth     3      3
    ## 2   oxygen float64                 mg L-1 time, depth  2, 3   2, 3
    ## 3 salinity float64                   1e-3 depth, time  3, 2   3, 2
    ## 4     time float64 hours since 2020-02-29        time     2      2

\
[`zarr_dimensions`](https://ajsmit.github.io/rzarr-pages/reference/zarr_variables.md)`(``p``)`

    ## depth  time 
    ##     3     2

## Select by depth or by position

A depth interval from 0 to 10 m contains the first two measurements. The
coordinate query uses metres, while a named positional index uses R
positions starting at one. The original dimension order is preserved in
both cases.

\
`upper`` ``<-`` `[`zarr_read_variable`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)`(``p``, ``"oxygen"``, subset ``=`` `[`list`](https://rdrr.io/r/base/list.html)`(``depth ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``0``, ``10``)``)``)`\
[`zarr_as_array`](https://ajsmit.github.io/rzarr-pages/reference/zarr_as_array.md)`(``upper``)`

    ##                      depth
    ## time                    0  10
    ##   2020-02-29          8.0 7.0
    ##   2020-02-29 06:00:00 7.9 7.1

\
[`zarr_select`](https://ajsmit.github.io/rzarr-pages/reference/zarr_select.md)`(``p``, ``"oxygen"``, index ``=`` `[`list`](https://rdrr.io/r/base/list.html)`(``depth ``=`` ``1``:``2``)``)`

    ##      [,1] [,2]
    ## [1,]  8.0  7.0
    ## [2,]  7.9  7.1

## Extend a shared time coordinate

A new profile requires one row of oxygen and one column of salinity. A
single update extends the time coordinate and both fields. The expected
length prevents an accidental repeat after a successful update.

\
[`zarr_append_dataset`](https://ajsmit.github.io/rzarr-pages/reference/zarr_append_dataset.md)`(`\
`  ``p``,`\
`  values ``=`` `[`list`](https://rdrr.io/r/base/list.html)`(`\
`    oxygen ``=`` `[`matrix`](https://rdrr.io/r/base/matrix.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``8.1``, ``7.2``, ``5.1``)``, nrow ``=`` ``1``)``,`\
`    salinity ``=`` `[`matrix`](https://rdrr.io/r/base/matrix.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``34.1``, ``34.3``, ``34.9``)``, ncol ``=`` ``1``)`\
`  ``)``,`\
`  along ``=`` ``"time"``,`\
`  coord ``=`` `[`as.POSIXct`](https://rdrr.io/r/base/as.POSIXlt.html)`(``"2020-02-29 12:00:00"``, tz ``=`` ``"UTC"``)``,`\
`  expected_length ``=`` ``2`\
`)`

## Combine measurements in a data frame

Each row identifies one depth and time. A column for each variable makes
the result suitable for plotting and statistical analysis. If one
variable has an extra depth axis, select compatible variables or work
with separate tables. Flattening a large array repeats each coordinate
many times, so request a manageable region before conversion.

\
`profiles`` ``<-`` `[`zarr_read_dataset`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_dataset.md)`(``p``, `[`c`](https://rdrr.io/r/base/c.html)`(``"oxygen"``, ``"salinity"``)``)`\
`observations`` ``<-`` `[`zarr_as_data_frame`](https://ajsmit.github.io/rzarr-pages/reference/zarr_as_array.md)`(``profiles``)`\
`observations`

    ##                  time depth oxygen salinity
    ## 1 2020-02-29 00:00:00     0    8.0     34.0
    ## 2 2020-02-29 06:00:00     0    7.9     34.0
    ## 3 2020-02-29 12:00:00     0    8.1     34.1
    ## 4 2020-02-29 00:00:00    10    7.0     34.2
    ## 5 2020-02-29 06:00:00    10    7.1     34.3
    ## 6 2020-02-29 12:00:00    10    7.2     34.3
    ## 7 2020-02-29 00:00:00    50    5.0     34.8
    ## 8 2020-02-29 06:00:00    50    5.2     34.9
    ## 9 2020-02-29 12:00:00    50    5.1     34.9

\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`nrow`](https://rdrr.io/r/base/nrow.html)`(``observations``)`` ``==`` ``9``, ``observations``$``salinity``[``9``]`` ``==`` ``34.9``)`\
[`zarr_close`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open.md)`(``p``)`\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(``path``, recursive ``=`` ``TRUE``)`

## Model calendars

The Gregorian calendar represents observed dates. Some model outputs use
twelve months of 30 days each. The character labels preserve 30 February
in a 360-day year. Numeric offsets remain available for calculations.

\
`p`` ``<-`` `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)`\
[`zarr_create`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create.md)`(``p``)`\
[`zarr_create_array`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create_array.md)`(``p``, ``"time"``, ``3``, dimensions ``=`` ``"time"``,`\
`                  attributes ``=`` `[`list`](https://rdrr.io/r/base/list.html)`(``units ``=`` ``"days since 2001-02-29"``,`\
`                                    calendar ``=`` ``"360_day"``)``)`\
[`zarr_write`](https://ajsmit.github.io/rzarr-pages/reference/zarr_write.md)`(``p``, ``"time"``, ``0``:``2``)`\
[`zarr_coords`](https://ajsmit.github.io/rzarr-pages/reference/zarr_coords.md)`(``p``, ``"time"``)`

    ## $time
    ## [1] "2001-02-29" "2001-02-30" "2001-03-01"

\
[`zarr_coords`](https://ajsmit.github.io/rzarr-pages/reference/zarr_coords.md)`(``p``, ``"time"``, decode ``=`` ``FALSE``)`

    ## $time
    ## [1] 0 1 2

\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(``p``, recursive ``=`` ``TRUE``)`
