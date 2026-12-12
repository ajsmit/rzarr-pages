# Compare waves, swell and wind off western South Africa

When the sea was roughest at 32 degrees south and 16 degrees east, how
high was the primary swell? The Global Ocean Waves Reanalysis (WAVERYS)
provides separate estimates for the total sea state, swell and locally
generated wind waves. Each estimate describes conditions over a grid
cell.

We use three-hourly values from [AfrOCE](https://afroce.uwc.ac.za/) from
15 February to 16 March 2020. The examples work offline with rzarr, GDAL
and the R package ncdf4. The NetCDF guide describes the five AfrOCE
files and their sources.

If you are new to Zarr, start with [Why use
rzarr?](https://ajsmit.github.io/rzarr-pages/articles/terminology.md) to
see how a map and a time series come from the same array and how to
summarise a record that exceeds the available memory.

## Import the wave record

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
[`zarr_backend`](https://ajsmit.github.io/rzarr-pages/reference/zarr_backend.md)`(``netcdf ``=`` ``TRUE``)`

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
    ## 
    ## $ncdf4
    ## [1] "1.24"

\
`path`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"waves"``)``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``,`\
`                         block_cells ``=`` ``192``)`\
`p`` ``<-`` `[`zarr_open`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open.md)`(``path``)`\
[`zarr_variables`](https://ajsmit.github.io/rzarr-pages/reference/zarr_variables.md)`(``p``)`

    ##               name   dtype                  units   dimensions     shape
    ## 1              lat float64          degrees_north          lat         2
    ## 2              lon float64           degrees_east          lon         3
    ## 3     swell_height float64                      m time, la.... 248, 2, 3
    ## 4             time float64 hours since 2020-02-15         time       248
    ## 5      wave_height float64                      m time, la.... 248, 2, 3
    ## 6 wind_wave_height float64                      m time, la.... 248, 2, 3
    ##     chunks
    ## 1        2
    ## 2        3
    ## 3 31, 2, 3
    ## 4      124
    ## 5 31, 2, 3
    ## 6 31, 2, 3

\
[`zarr_dimensions`](https://ajsmit.github.io/rzarr-pages/reference/zarr_variables.md)`(``p``)`

    ##  lat  lon time 
    ##    2    3  248

The first dimension is time, followed by latitude and longitude. The six
cells each have 248 sampling times. A chunk is a block of neighbouring
values compressed together. A request for a single value may require
decompressing a whole chunk.

## Select one location

\
`site`` ``<-`` `[`list`](https://rdrr.io/r/base/list.html)`(``lat ``=`` ``-``32``, lon ``=`` ``16``)`\
`sea`` ``<-`` `[`zarr_read_variable`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)`(``p``, ``"wave_height"``, subset ``=`` ``site``)`\
`sea``$``units`

    ## [1] "m"

\
[`dim`](https://rdrr.io/r/base/dim.html)`(``sea``$``data``)`

    ## [1] 248   1   1

\
[`head`](https://rdrr.io/r/utils/head.html)`(`[`as.array`](https://rdrr.io/r/base/array.html)`(``sea``)``[``, ``1``, ``1``]``)`

    ##          2020-02-15 2020-02-15 03:00:00 2020-02-15 06:00:00 2020-02-15 09:00:00 
    ##                2.31                2.30                2.31                2.31 
    ## 2020-02-15 12:00:00 2020-02-15 15:00:00 
    ##                2.26                2.24

The two spatial dimensions still have length one. The final line
extracts the first few values from the single cell. For one labelled
variable you can also use `as.data.frame(sea)`. To compare all
components, select the same coordinates across the dataset.

\
`fields`` ``<-`` `[`zarr_read_dataset`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_dataset.md)`(``p``, subset ``=`` ``site``)`\
`waves`` ``<-`` `[`zarr_as_data_frame`](https://ajsmit.github.io/rzarr-pages/reference/zarr_as_array.md)`(``fields``)`\
`peak`` ``<-`` ``waves``[`[`which.max`](https://rdrr.io/r/base/which.min.html)`(``waves``$``wave_height``)``, ``]`\
`peak`

    ##           time lat lon swell_height wave_height wind_wave_height
    ## 241 2020-03-16 -32  16         1.65        4.19              3.8

\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`nrow`](https://rdrr.io/r/base/nrow.html)`(``waves``)`` ``==`` ``248``, `[`round`](https://rdrr.io/r/base/Round.html)`(``peak``$``wave_height``, ``2``)`` ``==`` ``4.19``)`

The highest significant wave height in the selected series was 4.19 m at
00:00 UTC on 16 March. Primary swell height was 1.65 m and wind sea
height was 3.80 m. The heights of the components do not add linearly.
Significant wave height depends on the square root of the variance of
sea-surface displacement, and other swell components can contribute to
the total.

## Compare time scales

The ERA5 wind file gives a daily mean speed at 10 m. Average the eight
three-hourly wave heights on each UTC day before joining the two
records. The two products have different native resolutions, even at a
common centre.

\
`wind_path`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"wind"``)``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``)`\
`wind`` ``<-`` `[`as.data.frame`](https://rdrr.io/r/base/as.data.frame.html)`(`[`zarr_read_variable`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)`(``wind_path``, ``"wind_speed"``, ``site``)``)`\
`waves``$``day`` ``<-`` `[`as.Date`](https://rdrr.io/r/base/as.Date.html)`(``waves``$``time``, tz ``=`` ``"UTC"``)`\
`daily`` ``<-`` `[`aggregate`](https://rdrr.io/r/stats/aggregate.html)`(`[`cbind`](https://rdrr.io/r/base/cbind.html)`(``wave_height``, ``swell_height``, ``wind_wave_height``)`` ``~`` ``day``,`\
`                   data ``=`` ``waves``, FUN ``=`` ``mean``)`\
`paired`` ``<-`` `[`merge`](https://rdrr.io/r/base/merge.html)`(``daily``, ``wind``, by.x ``=`` ``"day"``, by.y ``=`` ``"time"``)`\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`nrow`](https://rdrr.io/r/base/nrow.html)`(``paired``)`` ``==`` ``31``)`\
[`head`](https://rdrr.io/r/utils/head.html)`(``paired``)`

    ##          day wave_height swell_height wind_wave_height lat lon wind_speed
    ## 1 2020-02-15     2.28875      1.66500          0.97250 -32  16      7.897
    ## 2 2020-02-16     1.86750      1.47875          0.31500 -32  16      5.527
    ## 3 2020-02-17     1.80000      1.18625          0.68625 -32  16      6.453
    ## 4 2020-02-18     2.79500      1.66500          1.42125 -32  16      9.340
    ## 5 2020-02-19     2.75375      1.94625          1.37000 -32  16      9.400
    ## 6 2020-02-20     2.16125      1.58250          1.21750 -32  16      8.974

Daily averaging removes variation within a day. Use the original
three-hourly record when the timing of a wave maximum is the question.

## Did the largest waves coincide with the strongest local wind?

The wind sea and primary swell can differ in their association with
local wind. Compare both components over the same 31 daily intervals.

\
`old`` ``<-`` `[`par`](https://rdrr.io/r/graphics/par.html)`(``mfrow ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``1``, ``2``)``, mar ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``4``, ``4``, ``2``, ``0.7``)``, mgp ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``2.3``, ``0.7``, ``0``)``)`\
`heights`` ``<-`` `[`c`](https://rdrr.io/r/base/c.html)`(``"wind_wave_height"``, ``"swell_height"``)`\
`for`` ``(``i`` ``in`` ``1``:``2``)`` ``{`\
`  `[`plot`](https://rdrr.io/r/graphics/plot.default.html)`(``paired``$``wind_speed``, ``paired``[[``heights``[``i``]``]``]``, pch ``=`` ``19``,`\
`       col ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"#006B71"``, ``"#AF522D"``)``[``i``]``, ylim ``=`` `[`range`](https://rdrr.io/r/base/range.html)`(``paired``[``heights``]``)``,`\
`       main ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"Wind sea"``, ``"Primary swell"``)``[``i``]``,`\
`       xlab ``=`` ``"Wind speed (m/s)"``, ylab ``=`` ``"Height (m)"``)`\
`}`

![Daily mean wind sea and primary swell heights against daily mean wind
speed at 32 degrees south and 16 degrees east, 15 February to 16 March
2020. Each point represents one
day.](rzarr_files/figure-html/sea-wind-1.png)

Daily mean wind sea and primary swell heights against daily mean wind
speed at 32 degrees south and 16 degrees east, 15 February to 16 March
2020. Each point represents one day.

\
[`par`](https://rdrr.io/r/graphics/par.html)`(``old``)`

\
`fields`` ``<-`` `[`c`](https://rdrr.io/r/base/c.html)`(``"wave_height"``, ``heights``)`\
`rho`` ``<-`` `[`vapply`](https://rdrr.io/r/base/lapply.html)`(``paired``[``fields``]``, ``function``(``x``)`` ``{`\
`  `[`cor`](https://rdrr.io/r/stats/cor.html)`(``x``, ``paired``$``wind_speed``, method ``=`` ``"spearman"``)`\
`}``, `[`numeric`](https://rdrr.io/r/base/numeric.html)`(``1``)``)`\
`comparison`` ``<-`` `[`data.frame`](https://rdrr.io/r/base/data.frame.html)`(`\
`  Component ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"Total sea"``, ``"Wind sea"``, ``"Primary swell"``)``,`\
`  Peak ``=`` `[`vapply`](https://rdrr.io/r/base/lapply.html)`(``paired``[``fields``]``, ``max``, `[`numeric`](https://rdrr.io/r/base/numeric.html)`(``1``)``)``,`\
`  Date ``=`` ``paired``$``day``[`[`vapply`](https://rdrr.io/r/base/lapply.html)`(``paired``[``fields``]``, ``which.max``, `[`integer`](https://rdrr.io/r/base/integer.html)`(``1``)``)``]``,`\
`  Correlation ``=`` ``rho`\
`)`\
`knitr``::`[`kable`](https://rdrr.io/pkg/knitr/man/kable.html)`(``comparison``, digits ``=`` ``2``, row.names ``=`` ``FALSE``,`\
`             caption ``=`` ``"Highest daily mean height (m), date of that maximum and Spearman rank correlation with daily wind speed."``)`

| Component     | Peak | Date       | Correlation |
|:--------------|-----:|:-----------|------------:|
| Total sea     | 3.78 | 2020-02-28 |        0.80 |
| Wind sea      | 2.74 | 2020-02-28 |        0.99 |
| Primary swell | 2.65 | 2020-02-29 |        0.37 |

Highest daily mean height (m), date of that maximum and Spearman rank
correlation with daily wind speed. {.table}

\
`paired``$``day``[`[`which.max`](https://rdrr.io/r/base/which.min.html)`(``paired``$``wind_speed``)``]`

    ## [1] "2020-03-15"

The rank correlation with local wind speed was 0.99 for wind sea and
0.37 for primary swell. Waves generated some distance away can reach the
site after the local wind has changed. The short record and dependence
between successive days limit the comparison to the sampled month.

## Find a grid cell near a station

Give a position in degrees and check the distance to the nearest
available centre. The file contains a small selection of cells. A closer
cell may exist in the full archive.

\
`sites`` ``<-`` `[`data.frame`](https://rdrr.io/r/base/data.frame.html)`(``station ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"A"``, ``"B"``)``, lat ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``-``32.1``, ``-``32.8``)``,`\
`                    lon ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``16.2``, ``16.9``)``)`\
`series`` ``<-`` `[`zarr_read_stations`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_stations.md)`(``wind_path``, variable ``=`` ``"wind_speed"``, stations ``=`` ``sites``)`\
`series``$``stations`

    ##   station lat_index lon_index lat lon requested_lat requested_lon distance_km
    ## 1       A         1         2 -32  16         -32.1          16.2    21.88479
    ## 2       B         2         3 -33  17         -32.8          16.9    24.11920

\
[`head`](https://rdrr.io/r/utils/head.html)`(`[`data.frame`](https://rdrr.io/r/base/data.frame.html)`(``time ``=`` ``series``$``time``, ``series``$``data``)``)`

    ##         time     A     B
    ## 1 2020-02-15 7.897 9.676
    ## 2 2020-02-16 5.527 6.782
    ## 3 2020-02-17 6.453 8.203
    ## 4 2020-02-18 9.340 9.551
    ## 5 2020-02-19 9.400 9.475
    ## 6 2020-02-20 8.974 9.526

\
[`zarr_close`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open.md)`(``p``)`\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``path``, ``wind_path``)``, recursive ``=`` ``TRUE``)`

Try the analysis at the second station. Compare the times of the highest
total and primary swell heights before calculating daily means.
