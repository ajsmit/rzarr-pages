# How does temperature vary with depth off western South Africa?

The sea surface warms and cools through the year. How far below the
surface can we see the difference between late summer and late winter?
We can compare February and August at the same locations and depths.

The [NOAA Physical Sciences Laboratory](https://psl.noaa.gov/) in
Boulder, Colorado, provides monthly potential temperatures from the
National Centers for Environmental Prediction (NCEP) Global Ocean Data
Assimilation System (GODAS). The example uses a subset of the [2020
reanalysis](https://downloads.psl.noaa.gov/Datasets/godas/pottmp.2020.nc).
The monthly values are model estimates informed by observations.
Potential temperature describes the temperature water would have at a
common reference pressure after a change in pressure without heat
exchange.

## From a map to a water column

A map shows one depth in one month. A profile shows all depths at one
location in one month. To retain both views, we need four dimensions. We
can select any combination by name.

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`p`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`\
`  `[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"profiles"``)``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``,`\
`  chunks ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``time ``=`` ``3``, depth ``=`` ``5``, lat ``=`` ``7``, lon ``=`` ``3``)`\
`)`\
`water`` ``<-`` `[`zarr_dataset`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``p``)``$``temperature`\
`water`

    ## Delayed field temperature 
    ##  time = 12, depth = 25, lat = 21, lon = 6 
    ##  Single field with 0 subsequent scalar operations

The depth labels give metres below sea level. Each date identifies the
first day of the month represented by the mean. Use the first longitude
in the grid and the latitude nearest 32 degrees south. Subtract 273.15
to express the temperatures in degrees Celsius.

\
`site`` ``<-`` `[`zarr_sel`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``water``, lat ``=`` ``-``32``, lon ``=`` ``12.5``, method ``=`` ``"nearest"``)`\
`pair`` ``<-`` `[`zarr_isel`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``site``, time ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``2``, ``8``)``)`\
`profiles`` ``<-`` `[`zarr_collect`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``pair`` ``-`` ``273.15``)`\
`profiles``$``coords`

    ## $time
    ## [1] "2020-02-01" "2020-08-01"
    ## 
    ## $depth
    ##  [1]   5  15  25  35  45  55  65  75  85  95 105 115 125 135 145 155 165 175 185
    ## [20] 195 205 215 225 238 262
    ## 
    ## $lat
    ## [1] -31.83364
    ## 
    ## $lon
    ## [1] 12.5

Only the two profiles pass to R. Even the latitude and longitude axes
remain present, each with a single coordinate.

\
`depth`` ``<-`` ``profiles``$``coords``$``depth`\
`temp`` ``<-`` ``profiles``$``data``[``, , ``1``, ``1``]`\
`colours`` ``<-`` `[`c`](https://rdrr.io/r/base/c.html)`(``"#BB4617"``, ``"#006D71"``)`\
[`matplot`](https://rdrr.io/r/graphics/matplot.html)`(`[`t`](https://rdrr.io/r/base/t.html)`(``temp``)``, ``depth``, type ``=`` ``"o"``, ylim ``=`` `[`rev`](https://rdrr.io/r/base/rev.html)`(`[`range`](https://rdrr.io/r/base/range.html)`(``depth``)``)``,`\
`        pch ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``16``, ``1``)``, col ``=`` ``colours``, lty ``=`` ``1``, lwd ``=`` ``2``,`\
`        xlab ``=`` ``"Potential temperature (degrees Celsius)"``, ylab ``=`` ``"Depth (m)"``)`\
[`legend`](https://rdrr.io/r/graphics/legend.html)`(``"bottomright"``, `[`c`](https://rdrr.io/r/base/c.html)`(``"February"``, ``"August"``)``, col ``=`` ``colours``,`\
`       lty ``=`` ``1``, pch ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``16``, ``1``)``, bty ``=`` ``"n"``)`

![February and August potential temperature profiles with depth
increasing downwards.](water-column_files/figure-html/profiles-1.png)

Monthly potential temperature at the offshore grid cell in February and
August 2020.

At 5 m, February minus August was 3.73 degrees Celsius. At the deepest
centre the difference was 0.01 degrees Celsius. A comparison within one
year describes conditions in 2020. Estimating the usual seasonal cycle
requires records from many years.

## How much of the grid contributes at each depth?

Coastal cells can be shallower than the requested depth. We can
calculate the area represented by valid temperatures at every depth and
month. The calculation uses the spherical area of each grid cell. A
partially wet cell contributes its full area when a value is present.

\
`area`` ``<-`` `[`zarr_weighted`](https://ajsmit.github.io/rzarr-pages/reference/zarr_weighted.md)`(``water``, statistic ``=`` ``"weight"``, na.rm ``=`` ``TRUE``)`\
`regional`` ``<-`` `[`zarr_weighted`](https://ajsmit.github.io/rzarr-pages/reference/zarr_weighted.md)`(``water``, na.rm ``=`` ``TRUE``)`\
[`data.frame`](https://rdrr.io/r/base/data.frame.html)`(`\
`  depth_m ``=`` ``depth``,`\
`  february_c ``=`` `[`round`](https://rdrr.io/r/base/Round.html)`(``regional``$``data``[``2``, ``]`` ``-`` ``273.15``, ``2``)``,`\
`  area_km2 ``=`` `[`round`](https://rdrr.io/r/base/Round.html)`(``area``$``data``[``2``, ``]``)`\
`)`

    ##    depth_m february_c area_km2
    ## 1        5      20.26   388594
    ## 2       15      20.16   388594
    ## 3       25      19.51   388594
    ## 4       35      18.58   388594
    ## 5       45      17.69   388594
    ## 6       55      16.74   388594
    ## 7       65      15.86   388594
    ## 8       75      15.16   388594
    ## 9       85      14.63   388594
    ## 10      95      14.21   388594
    ## 11     105      13.82   388594
    ## 12     115      13.47   388594
    ## 13     125      13.18   388594
    ## 14     135      12.92   388594
    ## 15     145      12.69   388594
    ## 16     155      12.49   388594
    ## 17     165      12.32   388594
    ## 18     175      12.17   388594
    ## 19     185      12.03   388594
    ## 20     195      11.87   388594
    ## 21     205      11.71   388594
    ## 22     215      11.57   388594
    ## 23     225      11.43   388594
    ## 24     238      11.24   388594
    ## 25     262      10.93   377868

\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(``p``, recursive ``=`` ``TRUE``)`

When comparing regional temperatures at two depths, check whether both
means represent the same part of the ocean. A difference in geographic
coverage can contribute to the apparent vertical gradient.

## How does the February profile change towards the coast?

At 32 degrees south the grid centres lie on either side of the latitude
of interest. Bilinear interpolation uses the neighbouring centres to
estimate temperatures along a line of constant latitude. As the seabed
becomes shallower towards the coast, the available profiles become
shorter.

\
`ocean`` ``<-`` `[`zarr_open_many`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open_many.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"profiles"``)``)`\
`february`` ``<-`` `[`zarr_isel`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``ocean``$``temperature``, time ``=`` ``2``)`\
`path`` ``<-`` `[`data.frame`](https://rdrr.io/r/base/data.frame.html)`(``lon ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``12.5``, ``17.5``)``, lat ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``-``32``, ``-``32``)``)`\
`section`` ``<-`` `[`zarr_transect`](https://ajsmit.github.io/rzarr-pages/reference/zarr_sample.md)`(``february``, ``path``, spacing_km ``=`` ``25``)`\
`km`` ``<-`` `[`unique`](https://rdrr.io/r/base/unique.html)`(``section``$``distance_km``)`\
`z`` ``<-`` `[`matrix`](https://rdrr.io/r/base/matrix.html)`(``section``$``temperature`` ``-`` ``273.15``, nrow ``=`` `[`length`](https://rdrr.io/r/base/length.html)`(``km``)``)`\
[`image`](https://rdrr.io/r/graphics/image.html)`(``km``, ``depth``, ``z``, ylim ``=`` `[`rev`](https://rdrr.io/r/base/rev.html)`(`[`range`](https://rdrr.io/r/base/range.html)`(``depth``)``)``, col ``=`` `[`hcl.colors`](https://rdrr.io/r/grDevices/palettes.html)`(``24``, ``"YlOrRd"``, rev ``=`` ``TRUE``)``,`\
`      xlab ``=`` ``"Distance east from 12.5 degrees E (km)"``, ylab ``=`` ``"Depth (m)"``)`\
[`contour`](https://rdrr.io/r/graphics/contour.html)`(``km``, ``depth``, ``z``, add ``=`` ``TRUE``, drawlabels ``=`` ``TRUE``)`

![A depth section of ocean potential temperature with gaps at shallow
coastal locations.](water-column_files/figure-html/section-1.png)

GODAS potential temperature along 32 degrees south, February 2020.
Labels give degrees Celsius and blank cells indicate missing estimates.

The spacing between samples along the line is finer than the spacing
between the original longitudes. Interpolation cannot resolve variation
at scales finer than the underlying reanalysis.

## Compare maps without loading every month

We can also view the same water column from above. In February, how does
the pattern at 5 m compare with the distribution at 55 m? Inspect the
axis labels first and request both depths by their values.

\
[`zarr_overview`](https://ajsmit.github.io/rzarr-pages/reference/zarr_overview.md)`(``ocean``)`

    ##      variable units  axis length             first              last
    ## 1 temperature     K  time     12        2020-01-01        2020-12-01
    ## 2 temperature     K depth     25                 5               262
    ## 3 temperature     K   lat     21 -34.8336181640625 -28.1669998168945
    ## 4 temperature     K   lon      6              12.5              17.5

\
`layers`` ``<-`` `[`zarr_sel`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``february``, depth ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``5``, ``55``)``, method ``=`` ``"exact"``)`\
[`zarr_explain`](https://ajsmit.github.io/rzarr-pages/reference/zarr_overview.md)`(``layers``)`

    ## $dimensions
    ##  time depth   lat   lon 
    ##     1     2    21     6 
    ## 
    ## $collect_bytes
    ## [1] 2016
    ## 
    ## $block
    ##  time depth   lat   lon 
    ##     1     2    21     6 
    ## 
    ## $block_count
    ## [1] 1
    ## 
    ## $workers_at_most
    ## [1] 1
    ## 
    ## $allowance_bytes
    ## [1] 16128

\
[`zarr_plot`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plot.md)`(``layers``, facet ``=`` ``"depth"``, palette ``=`` ``"YlGnBu"``)`

![Two February temperature maps at depths of 5 and 55 metres on a shared
colour scale.](water-column_files/figure-html/maps-1.png)

Monthly potential temperature in kelvin at 5 m and 55 m in February
2020. Contour labels give temperatures. White cells have no estimates.

Use the contours to compare temperatures at the same location. The two
maps share a colour scale. On a much larger grid the plot samples up to
400 positions per geographic axis by default. The underlying field
retains its original spatial resolution.

## How much memory should we allow?

[`zarr_explain()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_overview.md)
estimates the space occupied by a double precision array and the size of
a working block. To plan a reduction with a smaller working block, try
`options(rzarr.memory = "64 MB")`. The option affects the default
transfer size. R, decompression buffers and the output still need
additional memory. Set `block_cells` directly to choose a transfer size
for one calculation.

If the same derived field is needed repeatedly,
[`zarr_cache()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_overview.md)
writes a reusable local copy. For a statistical model that expects sites
in columns, combine the two geographic axes. We can restore the grid
before plotting the result.

\
`sites`` ``<-`` `[`zarr_stack`](https://ajsmit.github.io/rzarr-pages/reference/zarr_stack.md)`(``layers``)`\
`sites`

    ## Delayed field temperature 
    ##  time = 1, depth = 2, site = 126 
    ##  Single field with 0 subsequent scalar operations

\
[`zarr_unstack`](https://ajsmit.github.io/rzarr-pages/reference/zarr_stack.md)`(``sites``)`

    ## Delayed field temperature 
    ##  time = 1, depth = 2, lat = 21, lon = 6 
    ##  Single field with 0 subsequent scalar operations
