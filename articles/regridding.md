# How much seasonal variation remains on a coarser grid?

How does the difference between summer and winter sea-surface
temperature vary across the ocean west of the Cape? Does a coarser grid
preserve the regional mean and the range of local contrasts?

The monthly [OSTIA analysis](https://doi.org/10.5067/GHOST-4RM02)
supplied with rzarr covers 14 to 17.2 degrees east and 37 to 33.8
degrees south. Each cell contains the mean of all daily foundation
temperatures for the same calendar month from 1991 to 2020. We compare
February with August. The difference describes two months of the
seasonal cycle. It excludes variability between years and within each
month.

## Compare the same area at two resolutions

The original grid interval is 0.05 degrees. To average four cells along
each axis, place the new centres 0.1 degrees inside the original
boundary. The two grids then cover the same rectangle. The area method
accounts for the change in cell area with latitude.

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`file`` ``<-`` `[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"climatology"``)`\
`p`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(``file``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``)`\
`key`` ``<-`` ``"sea_surface_temperature"`\
`fine`` ``<-`` `[`zarr_read_variable`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)`(``p``, ``key``)`\
`lon`` ``<-`` `[`seq`](https://rdrr.io/r/base/seq.html)`(``14.1``, ``17.1``, by ``=`` ``0.2``)`\
`lat`` ``<-`` `[`seq`](https://rdrr.io/r/base/seq.html)`(``-``36.9``, ``-``33.9``, by ``=`` ``0.2``)`\
`coarse`` ``<-`` `[`zarr_regrid`](https://ajsmit.github.io/rzarr-pages/reference/zarr_regrid.md)`(``fine``, ``lon``, ``lat``, method ``=`` ``"area"``, workers ``=`` ``2``)`\
`contrast`` ``<-`` ``function``(``x``)`` ``x``$``data``[``2``, , ``]`` ``-`` ``x``$``data``[``8``, , ``]`

\
`limits`` ``<-`` `[`range`](https://rdrr.io/r/base/range.html)`(``contrast``(``fine``)``, ``contrast``(``coarse``)``)`\
`colours`` ``<-`` `[`hcl.colors`](https://rdrr.io/r/grDevices/palettes.html)`(``64``, ``"YlOrRd"``, rev ``=`` ``TRUE``)`\
`old`` ``<-`` `[`par`](https://rdrr.io/r/graphics/par.html)`(``no.readonly ``=`` ``TRUE``)`\
[`layout`](https://rdrr.io/r/graphics/layout.html)`(`[`matrix`](https://rdrr.io/r/base/matrix.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``1``, ``2``, ``3``, ``3``)``, ``2``, byrow ``=`` ``TRUE``)``, heights ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``5``, ``1``)``)`\
`draw`` ``<-`` ``function``(``x``, ``title``)`` ``{`\
`  `[`par`](https://rdrr.io/r/graphics/par.html)`(``mar ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``2``, ``2.5``, ``2``, ``0.6``)``, mgp ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``1.6``, ``0.4``, ``0``)``, tcl ``=`` ``-``0.2``)`\
`  `[`image`](https://rdrr.io/r/graphics/image.html)`(``x``$``coords``$``lon``, ``x``$``coords``$``lat``, `[`t`](https://rdrr.io/r/base/t.html)`(``contrast``(``x``)``)``, zlim ``=`` ``limits``,`\
`        col ``=`` ``colours``, xlab ``=`` ``""``, ylab ``=`` ``""``, axes ``=`` ``FALSE``,`\
`        main ``=`` ``title``, asp ``=`` ``1`` ``/`` `[`cos`](https://rdrr.io/r/base/Trig.html)`(``35.4`` ``*`` ``pi`` ``/`` ``180``)``, useRaster ``=`` ``TRUE``)`\
`  `[`axis`](https://rdrr.io/r/graphics/axis.html)`(``1``, ``14``:``17``, `[`paste0`](https://rdrr.io/r/base/paste.html)`(``14``:``17``, ``" E"``)``, cex.axis ``=`` ``0.8``)`\
`  `[`axis`](https://rdrr.io/r/graphics/axis.html)`(``2``, ``-``37``:``-``34``, `[`paste0`](https://rdrr.io/r/base/paste.html)`(``37``:``34``, ``" S"``)``, las ``=`` ``1``, cex.axis ``=`` ``0.8``)`\
`  `[`box`](https://rdrr.io/r/graphics/box.html)`(``)`\
`}`\
`draw``(``fine``, ``"0.05 degree grid"``)`\
`draw``(``coarse``, ``"0.20 degree grid"``)`\
[`par`](https://rdrr.io/r/graphics/par.html)`(``mar ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``2.3``, ``6``, ``0.3``, ``6``)``, mgp ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``1.4``, ``0.35``, ``0``)``, tcl ``=`` ``-``0.2``)`\
`scale`` ``<-`` `[`seq`](https://rdrr.io/r/base/seq.html)`(``limits``[``1``]``, ``limits``[``2``]``, length.out ``=`` ``64``)`\
[`image`](https://rdrr.io/r/graphics/image.html)`(``scale``, ``1``, `[`matrix`](https://rdrr.io/r/base/matrix.html)`(``scale``)``, col ``=`` ``colours``, yaxt ``=`` ``"n"``, ylab ``=`` ``""``,`\
`      xlab ``=`` ``"February minus August (degrees Celsius)"``, cex.axis ``=`` ``0.85``)`

![February minus August mean sea-surface temperature (degrees Celsius),
1991 to 2020. Both maps use the same colour scale. Coordinates are in
degrees east and degrees
south.](regridding_files/figure-html/spatial-1.png)

February minus August mean sea-surface temperature (degrees Celsius),
1991 to 2020. Both maps use the same colour scale. Coordinates are in
degrees east and degrees south.

\
[`par`](https://rdrr.io/r/graphics/par.html)`(``old``)`

On each regular grid, the relative areas of cells in different latitude
bands are proportional to the cosine of latitude. Use the area of each
cell in square kilometres to weight the regional mean.

\
`summary_row`` ``<-`` ``function``(``x``)`` ``{`\
`  ``delta`` ``<-`` ``contrast``(``x``)`\
`  ``w`` ``<-`` `[`zarr_cell_area`](https://ajsmit.github.io/rzarr-pages/reference/zarr_cell_area.md)`(``x``$``coords``$``lon``, ``x``$``coords``$``lat``)`\
`  `[`c`](https://rdrr.io/r/base/c.html)`(``Cells ``=`` `[`length`](https://rdrr.io/r/base/length.html)`(``delta``)``, Minimum ``=`` `[`min`](https://rdrr.io/r/base/Extremes.html)`(``delta``)``,`\
`    Mean ``=`` `[`weighted.mean`](https://rdrr.io/r/stats/weighted.mean.html)`(``delta``, ``w``)``, Maximum ``=`` `[`max`](https://rdrr.io/r/base/Extremes.html)`(``delta``)``)`\
`}`\
`results`` ``<-`` `[`rbind`](https://rdrr.io/r/base/cbind.html)`(``"0.05 degrees"`` ``=`` ``summary_row``(``fine``)``,`\
`                 ``"0.20 degrees"`` ``=`` ``summary_row``(``coarse``)``)`\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`abs`](https://rdrr.io/r/base/MathFun.html)`(`[`diff`](https://rdrr.io/r/base/diff.html)`(``results``[``, ``"Mean"``]``)``)`` ``<`` ``1e-9``)`\
`knitr``::`[`kable`](https://rdrr.io/pkg/knitr/man/kable.html)`(``results``, digits ``=`` ``3``,`\
`             caption ``=`` ``"February minus August temperature by grid spacing (degrees Celsius)."``)`

|              | Cells | Minimum | Mean | Maximum |
|:-------------|------:|--------:|-----:|--------:|
| 0.05 degrees |  4096 |   4.116 | 4.59 |   4.973 |
| 0.20 degrees |   256 |   4.154 | 4.59 |   4.966 |

February minus August temperature by grid spacing (degrees Celsius).
{.table}

February was warmer throughout the selected region. The smallest
contrast increased from 4.12 to 4.15 degrees Celsius on the coarser
grid. Spatial averaging reduces local extremes. The area-weighted mean
remained 4.59 degrees Celsius because the target cells partition the
same area and all source values are present.

## Estimate a value at a position

For a comparison with measurements at a mooring, bilinear interpolation
uses the four surrounding centres. The nearest method selects one
centre. Neither estimate describes a point measurement at a specified
depth.

\
`site`` ``<-`` `[`zarr_regrid`](https://ajsmit.github.io/rzarr-pages/reference/zarr_regrid.md)`(``fine``, lon ``=`` ``16``, lat ``=`` ``-``35``)`\
`near`` ``<-`` `[`zarr_regrid`](https://ajsmit.github.io/rzarr-pages/reference/zarr_regrid.md)`(``fine``, lon ``=`` ``16``, lat ``=`` ``-``35``, method ``=`` ``"nearest"``)`\
`span`` ``<-`` `[`apply`](https://rdrr.io/r/base/apply.html)`(``fine``$``data``, ``1``, ``range``)`\
`old`` ``<-`` `[`par`](https://rdrr.io/r/graphics/par.html)`(``mar ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``3``, ``4``, ``1``, ``1``)``)`\
[`plot`](https://rdrr.io/r/graphics/plot.default.html)`(``1``:``12``, ``site``$``data``[``, ``1``, ``1``]``, type ``=`` ``"n"``, ylim ``=`` `[`range`](https://rdrr.io/r/base/range.html)`(``span``)``,`\
`     xaxt ``=`` ``"n"``, ylab ``=`` ``"Temperature (degrees Celsius)"``, xlab ``=`` ``""``)`\
[`axis`](https://rdrr.io/r/graphics/axis.html)`(``1``, ``1``:``12``, ``month.abb``, cex.axis ``=`` ``0.75``)`\
[`segments`](https://rdrr.io/r/graphics/segments.html)`(``1``:``12``, ``span``[``1``, ``]``, ``1``:``12``, ``span``[``2``, ``]``, lwd ``=`` ``4``, col ``=`` ``"#9BCACC"``)`\
[`lines`](https://rdrr.io/r/graphics/lines.html)`(``1``:``12``, ``site``$``data``[``, ``1``, ``1``]``, type ``=`` ``"o"``, pch ``=`` ``16``, col ``=`` ``"#064865"``)`

![Mean annual cycle of foundation temperature at 16 degrees east and 35
degrees south, 1991 to 2020. Bars show the range across the full region
in each month.](regridding_files/figure-html/monthly-1.png)

Mean annual cycle of foundation temperature at 16 degrees east and 35
degrees south, 1991 to 2020. Bars show the range across the full region
in each month.

\
[`par`](https://rdrr.io/r/graphics/par.html)`(``old``)`\
[`max`](https://rdrr.io/r/base/Extremes.html)`(`[`abs`](https://rdrr.io/r/base/MathFun.html)`(``near``$``data`` ``-`` ``site``$``data``)``)`

    ## [1] 0.01368618

The last calculation measures sensitivity to the interpolation method at
one position. A finer target grid cannot recover variations below the
original spatial resolution. For coastlines, the default propagates
missing values. Setting `na.rm = TRUE` averages the available portion of
each cell, which can change the sampled area from month to month.

## Compare sites at a fixed spacing in metres

A survey along an east-west transect might use stations 20 km apart. The
projected grid below uses metres in UTM zone 33S. Each estimate comes
from the nearest OSTIA centre. We retain the distance to check whether
the 4 km sampling limit excludes any stations.

\
`easting`` ``<-`` `[`seq`](https://rdrr.io/r/base/seq.html)`(``500000``, ``620000``, ``20000``)`\
`line`` ``<-`` `[`zarr_remap`](https://ajsmit.github.io/rzarr-pages/reference/zarr_remap.md)`(``fine``, ``easting``, ``6100000``, target_crs ``=`` ``"EPSG:32733"``,`\
`                   out_axes ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"y"``, ``"x"``)``, max_km ``=`` ``4``)`\
`knitr``::`[`kable`](https://rdrr.io/pkg/knitr/man/kable.html)`(`[`data.frame`](https://rdrr.io/r/base/data.frame.html)`(``easting_m ``=`` ``easting``,`\
`                         distance_km ``=`` `[`as.vector`](https://rdrr.io/r/base/vector.html)`(``line``$``distance_km``)``,`\
`                         contrast_C ``=`` `[`as.vector`](https://rdrr.io/r/base/vector.html)`(``contrast``(``line``)``)``)``, digits ``=`` ``2``,`\
`             caption ``=`` ``"Distance to each OSTIA centre and February minus August temperature at a northing of 6,100,000 m."``)`

| easting_m | distance_km | contrast_C |
|----------:|------------:|-----------:|
|    500000 |        3.03 |       4.76 |
|    520000 |        2.04 |       4.76 |
|    540000 |        2.34 |       4.74 |
|    560000 |        2.30 |       4.71 |
|    580000 |        1.70 |       4.66 |
|    600000 |        2.62 |       4.65 |
|    620000 |        1.34 |       4.67 |

Distance to each OSTIA centre and February minus August temperature at a
northing of 6,100,000 m. {.table}

On a curvilinear ocean model grid, longitude and latitude can both vary
along a row. Supply the model’s two matrices as `source_x` and
`source_y` and identify the row and column dimensions with
`axes = c("j", "i")`. A nearby centre can lie across a peninsula. Check
the grid geometry and the land mask before comparing coastal stations.

## Process one map at a time

The store version uses the same weights for each map. One 64 by 64
source map fits in 4,096 elements. The limit applies separately to each
array used in the calculation. A long daily record can remain on disk.

\
`q`` ``<-`` `[`zarr_regrid_store`](https://ajsmit.github.io/rzarr-pages/reference/zarr_regrid.md)`(``p``, ``key``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``, ``lon``, ``lat``, ``"area"``,`\
`                       block_cells ``=`` ``4096``)`\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`isTRUE`](https://rdrr.io/r/base/Logic.html)`(`[`all.equal`](https://rdrr.io/r/base/all.equal.html)`(``coarse``, `[`zarr_read_variable`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)`(``q``, ``key``)``)``)``)`\
`output`` ``<-`` `[`zarr_to_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_to_netcdf.md)`(``q``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``fileext ``=`` ``".nc"``)``, variables ``=`` ``key``)`\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``p``, ``q``, ``output``)``, recursive ``=`` ``TRUE``)`

## Compare a daily mean with an instantaneous estimate

WAVERYS provides eight estimates of significant wave height per day. A
daily wind speed is best paired with a summary over the same day. For a
survey at 10:00 UTC we can instead interpolate between 09:00 and 12:00
UTC. The estimates describe different time intervals.

\
`p`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"waves"``)``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``)`\
`waves`` ``<-`` `[`zarr_read_variable`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)`(``p``, ``"wave_height"``, `[`list`](https://rdrr.io/r/base/list.html)`(``lat ``=`` ``-``32``, lon ``=`` ``16``)``)`\
`daily`` ``<-`` `[`zarr_aggregate_time`](https://ajsmit.github.io/rzarr-pages/reference/zarr_aggregate_time.md)`(``waves``)`\
`times`` ``<-`` `[`as.POSIXct`](https://rdrr.io/r/base/as.POSIXlt.html)`(``daily``$``coords``$``time``, tz ``=`` ``"UTC"``)`` ``+`` ``10`` ``*`` ``3600`\
`at_sea`` ``<-`` `[`zarr_interpolate`](https://ajsmit.github.io/rzarr-pages/reference/zarr_interpolate.md)`(``waves``, `[`list`](https://rdrr.io/r/base/list.html)`(``time ``=`` ``times``)``)`\
`sample`` ``<-`` `[`data.frame`](https://rdrr.io/r/base/data.frame.html)`(``Date ``=`` ``daily``$``coords``$``time``,`\
`                     Daily ``=`` `[`as.vector`](https://rdrr.io/r/base/vector.html)`(``daily``$``data``)``,`\
`                     Survey ``=`` `[`as.vector`](https://rdrr.io/r/base/vector.html)`(``at_sea``$``data``)``)`\
`knitr``::`[`kable`](https://rdrr.io/pkg/knitr/man/kable.html)`(`[`head`](https://rdrr.io/r/utils/head.html)`(``sample``[`[`order`](https://rdrr.io/r/base/order.html)`(``-``sample``$``Daily``)``, ``]``)``, digits ``=`` ``2``, row.names ``=`` ``FALSE``,`\
`             caption ``=`` ``"Daily means and 10:00 UTC estimates of wave height (m) on the six days with the highest daily means."``)`

| Date       | Daily | Survey |
|:-----------|------:|-------:|
| 2020-02-28 |  3.78 |   3.72 |
| 2020-03-16 |  3.65 |   3.59 |
| 2020-02-23 |  3.46 |   3.68 |
| 2020-03-09 |  3.30 |   3.24 |
| 2020-02-24 |  3.16 |   3.21 |
| 2020-02-29 |  3.14 |   3.20 |

Daily means and 10:00 UTC estimates of wave height (m) on the six days
with the highest daily means. {.table}

\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(``p``, recursive ``=`` ``TRUE``)`

A large difference on one day can arise when wave height changes within
hours. For an event maximum, retain the original three-hourly series.

## Reproduce the larger memory check

The performance guide describes how to prepare `maps.zarr`. The complete
31-year field would require about 354 MiB as R doubles. The following
calculation ran with a 160 MiB R vector heap, using
`R_MAX_VSIZE=160M Rscript` and a script containing the code below. That
limit applies to R vectors. GDAL and the compression libraries allocate
additional memory.

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`key`` ``<-`` ``"sea_surface_temperature"`\
`lon`` ``<-`` `[`seq`](https://rdrr.io/r/base/seq.html)`(``14.3``, ``16.9``, by ``=`` ``0.2``)`\
`lat`` ``<-`` `[`seq`](https://rdrr.io/r/base/seq.html)`(``-``36.7``, ``-``34.1``, by ``=`` ``0.2``)`\
`q`` ``<-`` `[`zarr_regrid_store`](https://ajsmit.github.io/rzarr-pages/reference/zarr_regrid.md)`(``"maps.zarr"``, ``key``, ``"interior.zarr"``,`\
`                       ``lon``, ``lat``, method ``=`` ``"area"``, block_cells ``=`` ``31`` ``*`` ``64`` ``*`` ``64``)`\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`identical`](https://rdrr.io/r/base/identical.html)`(`[`zarr_coords`](https://ajsmit.github.io/rzarr-pages/reference/zarr_coords.md)`(``"maps.zarr"``, ``key``)``$``time``,`\
`                    `[`zarr_coords`](https://ajsmit.github.io/rzarr-pages/reference/zarr_coords.md)`(``q``, ``key``)``$``time``)``)`\
`for`` ``(``i`` ``in`` `[`c`](https://rdrr.io/r/base/c.html)`(``1``, ``31``, ``32``, ``11323``)``)`` ``{`\
`  ``day`` ``<-`` `[`zarr_coords`](https://ajsmit.github.io/rzarr-pages/reference/zarr_coords.md)`(``q``, ``key``)``$``time``[``i``]`\
`  ``original`` ``<-`` `[`zarr_read_variable`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)`(``"maps.zarr"``, ``key``, `[`list`](https://rdrr.io/r/base/list.html)`(``time ``=`` ``day``)``)`\
`  ``saved`` ``<-`` `[`zarr_read_variable`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)`(``q``, ``key``, `[`list`](https://rdrr.io/r/base/list.html)`(``time ``=`` ``day``)``)`\
`  `[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`isTRUE`](https://rdrr.io/r/base/Logic.html)`(`[`all.equal`](https://rdrr.io/r/base/all.equal.html)`(`[`zarr_regrid`](https://ajsmit.github.io/rzarr-pages/reference/zarr_regrid.md)`(``original``, ``lon``, ``lat``, ``"area"``)``, ``saved``)``)``)`\
`}`

The target covers the interior of the original domain. All 11,323 daily
maps retain the same dates. The spot checks include the last day of one
block and the first day of the next block.
