# How closely do wind sea and swell vary with local wind speed?

Wind blowing over the sea transfers energy to surface waves. Swell can
arrive from storms far from the sampling site. How closely does the
height of each wave component vary with local wind speed off western
South Africa?

The two NetCDF files in rzarr contain six common locations at 32 and 33
degrees south between 15 and 17 degrees east. We compare daily ERA5 wind
speed at 10 m with WAVERYS wind sea and primary swell from 15 February
to 16 March 2020. The NetCDF guide describes the reanalyses and how
AfrOCE sampled each grid.

## Inspect a day at one location

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`waves`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"waves"``)``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``)`\
`wind`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"wind"``)``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``)`\
`sea`` ``<-`` `[`zarr_dataset`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``waves``, `[`c`](https://rdrr.io/r/base/c.html)`(``"wind_wave_height"``, ``"swell_height"``)``)`\
`sea`

    ## Delayed Zarr dataset
    ##  wind_wave_height (time = 248, lat = 2, lon = 3)
    ##  swell_height (time = 248, lat = 2, lon = 3)

Each field has a time axis and two spatial axes. The dataset records
where to find the measurements. Select by coordinate with
[`zarr_sel()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)
and by position with
[`zarr_isel()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md).
R counts from one. Only the selected measurements are loaded by
[`zarr_collect()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md).

\
`site`` ``<-`` `[`zarr_sel`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``sea``, lat ``=`` ``-``32``, lon ``=`` ``16``)`\
`first_day`` ``<-`` `[`zarr_isel`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``site``, time ``=`` ``1``:``8``)`\
`samples`` ``<-`` `[`zarr_as_data_frame`](https://ajsmit.github.io/rzarr-pages/reference/zarr_as_array.md)`(`[`zarr_collect`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``first_day``)``)`\
`knitr``::`[`kable`](https://rdrr.io/pkg/knitr/man/kable.html)`(``samples``, digits ``=`` ``2``,`\
`             caption ``=`` ``"Three-hourly heights of wind sea and primary swell (m) at 32 degrees south, 16 degrees east. Times are UTC."``)`

| time                | lat | lon | wind_wave_height | swell_height |
|:--------------------|----:|----:|-----------------:|-------------:|
| 2020-02-15 00:00:00 | -32 |  16 |             0.93 |         1.96 |
| 2020-02-15 03:00:00 | -32 |  16 |             1.21 |         1.85 |
| 2020-02-15 06:00:00 | -32 |  16 |             1.24 |         1.70 |
| 2020-02-15 09:00:00 | -32 |  16 |             1.26 |         1.61 |
| 2020-02-15 12:00:00 | -32 |  16 |             1.08 |         1.53 |
| 2020-02-15 15:00:00 | -32 |  16 |             1.28 |         1.43 |
| 2020-02-15 18:00:00 | -32 |  16 |             0.66 |         1.47 |
| 2020-02-15 21:00:00 | -32 |  16 |             0.12 |         1.77 |

Three-hourly heights of wind sea and primary swell (m) at 32 degrees
south, 16 degrees east. Times are UTC. {.table}

## Match the sampling intervals

Each daily wind value corresponds to eight three-hourly wave records. A
single pass through each wave field gives the daily mean and the number
of available measurements. A day with fewer records could give a biased
mean during a storm.

\
`daily`` ``<-`` ``function``(``x``)`` ``{`\
`  ``result`` ``<-`` `[`zarr_reduce`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)`(``x``, along ``=`` ``"time"``, statistic ``=`` ``"summary"``, by ``=`` ``"day"``)`\
`  `[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`all`](https://rdrr.io/r/base/all.html)`(``result``$``count``$``data`` ``==`` ``8``)``)`\
`  ``result``$``mean`\
`}`\
`wind_sea`` ``<-`` ``daily``(``sea``$``wind_wave_height``)`\
`swell`` ``<-`` ``daily``(``sea``$``swell_height``)`\
`speed`` ``<-`` `[`zarr_read_variable`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)`(``wind``, ``"wind_speed"``)`\
`matched`` ``<-`` `[`zarr_align`](https://ajsmit.github.io/rzarr-pages/reference/zarr_align.md)`(``speed``, ``wind_sea``)`\
`daily_data`` ``<-`` `[`zarr_as_data_frame`](https://ajsmit.github.io/rzarr-pages/reference/zarr_as_array.md)`(`[`list`](https://rdrr.io/r/base/list.html)`(`\
`  speed ``=`` ``matched``$``x``, wind_sea ``=`` ``matched``$``y``, swell ``=`` ``swell`\
`)``)`

[`zarr_align()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_align.md)
matches dates and locations even if the order of the axes differs. The
default requires complete agreement. Use `join = "inner"` to retain
overlapping dates when records differ in length. Check the number and
distribution of omitted days before interpreting correlations.

## Compare the wave components at each site

\
`locations`` ``<-`` `[`split`](https://rdrr.io/r/base/split.html)`(``daily_data``, `[`list`](https://rdrr.io/r/base/list.html)`(``daily_data``$``lat``, ``daily_data``$``lon``)``)`\
`correlations`` ``<-`` `[`do.call`](https://rdrr.io/r/base/do.call.html)`(``rbind``, `[`lapply`](https://rdrr.io/r/base/lapply.html)`(``locations``, ``function``(``x``)`` ``{`\
`  `[`data.frame`](https://rdrr.io/r/base/data.frame.html)`(``lat ``=`` ``x``$``lat``[``1``]``, lon ``=`` ``x``$``lon``[``1``]``, days ``=`` `[`nrow`](https://rdrr.io/r/base/nrow.html)`(``x``)``,`\
`             wind_sea ``=`` `[`cor`](https://rdrr.io/r/stats/cor.html)`(``x``$``speed``, ``x``$``wind_sea``)``,`\
`             swell ``=`` `[`cor`](https://rdrr.io/r/stats/cor.html)`(``x``$``speed``, ``x``$``swell``)``)`\
`}``)``)`\
`knitr``::`[`kable`](https://rdrr.io/pkg/knitr/man/kable.html)`(``correlations``, digits ``=`` ``3``, row.names ``=`` ``FALSE``,`\
`             caption ``=`` ``"Pearson correlations of daily wind speed with daily mean wave heights by latitude and longitude."``)`

| lat | lon | days | wind_sea | swell |
|----:|----:|-----:|---------:|------:|
| -33 |  15 |   31 |    0.963 | 0.308 |
| -32 |  15 |   31 |    0.966 | 0.419 |
| -33 |  16 |   31 |    0.966 | 0.344 |
| -32 |  16 |   31 |    0.969 | 0.374 |
| -33 |  17 |   31 |    0.972 | 0.391 |
| -32 |  17 |   31 |    0.970 | 0.369 |

Pearson correlations of daily wind speed with daily mean wave heights by
latitude and longitude. {.table}

\
`station`` ``<-`` `[`subset`](https://rdrr.io/r/base/subset.html)`(``daily_data``, ``lat`` ``==`` ``-``32`` ``&`` ``lon`` ``==`` ``16``)`\
`old`` ``<-`` `[`par`](https://rdrr.io/r/graphics/par.html)`(``mfrow ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``1``, ``2``)``, mar ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``4``, ``4``, ``1.8``, ``0.5``)``)`\
`limits`` ``<-`` `[`range`](https://rdrr.io/r/base/range.html)`(``0``, ``station``$``wind_sea``, ``station``$``swell``)`\
`for`` ``(``component`` ``in`` `[`c`](https://rdrr.io/r/base/c.html)`(``"wind_sea"``, ``"swell"``)``)`` ``{`\
`  `[`plot`](https://rdrr.io/r/graphics/plot.default.html)`(``station``$``speed``, ``station``[[``component``]``]``, pch ``=`` ``16``, ylim ``=`` ``limits``,`\
`       col ``=`` ``if`` ``(``component`` ``==`` ``"swell"``)`` ``"#B64E29"`` ``else`` ``"#126D72"``,`\
`       main ``=`` ``if`` ``(``component`` ``==`` ``"swell"``)`` ``"Primary swell"`` ``else`` ``"Wind sea"``,`\
`       xlab ``=`` ``"Wind speed (m/s)"``, ylab ``=`` ``"Wave height (m)"``)`\
`}`

![Daily mean heights of wind sea and primary swell against wind speed at
10 m at 32 degrees south, 16 degrees east. Each point represents one
day.](wind-and-waves_files/figure-html/wind-1.png)

Daily mean heights of wind sea and primary swell against wind speed at
10 m at 32 degrees south, 16 degrees east. Each point represents one
day.

\
[`par`](https://rdrr.io/r/graphics/par.html)`(``old``)`

At all six sites the daily height of wind sea correlated more strongly
with local wind speed than did the height of primary swell. Consecutive
days can sample the same storm and nearby sites can share weather
systems. These correlations describe one month of reanalysis. Testing
whether the contrast persists across seasons requires longer records.

## When was wind sea higher than primary swell?

The local wind speed and the height of wind sea were closely correlated.
How often did wind sea exceed primary swell in height? Compare each pair
at the original three-hourly sampling interval. The proportion below
describes the frequency of that condition among valid pairs. Other swell
components can also contribute to total wave energy.

\
`higher`` ``<-`` ``sea``$``wind_wave_height`` ``>`` ``sea``$``swell_height`\
`frequency`` ``<-`` `[`zarr_reduce`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)`(``higher``, along ``=`` ``"time"``, statistic ``=`` ``"summary"``,`\
`                         na.rm ``=`` ``TRUE``)`\
`table`` ``<-`` `[`zarr_as_data_frame`](https://ajsmit.github.io/rzarr-pages/reference/zarr_as_array.md)`(`[`list`](https://rdrr.io/r/base/list.html)`(``samples ``=`` ``frequency``$``count``,`\
`                                 higher ``=`` ``frequency``$``sum``,`\
`                                 fraction ``=`` ``frequency``$``mean``)``)`\
`knitr``::`[`kable`](https://rdrr.io/pkg/knitr/man/kable.html)`(``table``, digits ``=`` ``3``,`\
`             caption ``=`` ``"Number of valid pairs, number with higher wind sea and fraction of pairs with higher wind sea."``)`

| lat | lon | samples | higher | fraction |
|----:|----:|--------:|-------:|---------:|
| -32 |  15 |     248 |     74 |    0.298 |
| -33 |  15 |     248 |     91 |    0.367 |
| -32 |  16 |     248 |     56 |    0.226 |
| -33 |  16 |     248 |     87 |    0.351 |
| -32 |  17 |     248 |     34 |    0.137 |
| -33 |  17 |     248 |     63 |    0.254 |

Number of valid pairs, number with higher wind sea and fraction of pairs
with higher wind sea. {.table}

The comparison remains delayed until the reduction. The highest
frequency occurred at 33 degrees south and 15 degrees east. A count of
samples can include several observations from the same storm.

## Compare a windy day with the local mean

The mean at each site has no time dimension. Subtracting the mean field
from the daily wind field matches each location by name and coordinate
before applying the subtraction across dates. A single regional mean
would also include persistent spatial differences in wind speed.

\
`local_mean`` ``<-`` `[`zarr_reduce`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)`(``wind``, ``"wind_speed"``, ``"time"``)`\
`departure`` ``<-`` `[`zarr_lazy`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``wind``, ``"wind_speed"``)`` ``-`` ``local_mean`\
`day`` ``<-`` ``station``$``time``[`[`which.max`](https://rdrr.io/r/base/which.min.html)`(``station``$``speed``)``]`\
`anomaly`` ``<-`` `[`zarr_collect`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(`[`zarr_sel`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``departure``, time ``=`` ``day``)``)`\
`knitr``::`[`kable`](https://rdrr.io/pkg/knitr/man/kable.html)`(`[`as.data.frame`](https://rdrr.io/r/base/as.data.frame.html)`(``anomaly``)``, digits ``=`` ``2``,`\
`             caption ``=`` ``"Wind speed departures (m/s) from the 31-day site mean on the windiest day at 32 degrees south, 16 degrees east."``)`

| time       | lat | lon | wind_speed |
|:-----------|----:|----:|-----------:|
| 2020-03-15 | -32 |  15 |       4.65 |
| 2020-03-15 | -33 |  15 |       4.15 |
| 2020-03-15 | -32 |  16 |       5.41 |
| 2020-03-15 | -33 |  16 |       4.65 |
| 2020-03-15 | -32 |  17 |       5.40 |
| 2020-03-15 | -33 |  17 |       4.77 |

Wind speed departures (m/s) from the 31-day site mean on the windiest
day at 32 degrees south, 16 degrees east. {.table}

\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``wind``, ``waves``)``, recursive ``=`` ``TRUE``)`

The subtraction uses the two-dimensional map of site means on each date.
Only the selected day is collected. For a longer record,
`zarr_compute(departure, destination, name = "wind_departure")` writes
all daily departures in blocks to a new store. Choose a new directory
path for `destination` before removing the source files.

## How long did high waves persist?

A three-hourly record distinguishes a brief peak from an episode of
rough seas lasting several days. Here we define an episode as at least
four consecutive intervals with significant wave height above 3 m. The
threshold illustrates a calculation. A threshold for fieldwork would
depend on the vessel, site and activity.

\
`p`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"waves"``)``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``)`\
`height`` ``<-`` `[`zarr_dataset`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``p``)``$``wave_height`\
`episodes`` ``<-`` `[`zarr_events`](https://ajsmit.github.io/rzarr-pages/reference/zarr_events.md)`(`\
`  ``height``, threshold ``=`` ``3``, min_duration ``=`` ``12``, duration_units ``=`` ``"hours"`\
`)`\
`offshore`` ``<-`` `[`subset`](https://rdrr.io/r/base/subset.html)`(``episodes``, ``lat`` ``==`` ``-``32`` ``&`` ``lon`` ``==`` ``15``)`\
`knitr``::`[`kable`](https://rdrr.io/pkg/knitr/man/kable.html)`(``offshore``, digits ``=`` ``2``)`

| lat | lon | start               | end                 | duration | peak | cumulative |
|----:|----:|:--------------------|:--------------------|---------:|-----:|-----------:|
| -32 |  15 | 2020-02-18 06:00:00 | 2020-02-19 12:00:00 |       33 | 3.56 |       7.62 |
| -32 |  15 | 2020-02-23 00:00:00 | 2020-02-24 18:00:00 |       45 | 4.10 |      30.54 |
| -32 |  15 | 2020-02-27 12:00:00 | 2020-02-29 18:00:00 |       57 | 4.48 |      54.27 |
| -32 |  15 | 2020-03-08 12:00:00 | 2020-03-10 06:00:00 |       45 | 3.44 |      11.10 |
| -32 |  15 | 2020-03-10 18:00:00 | 2020-03-11 12:00:00 |       21 | 3.30 |       3.81 |
| -32 |  15 | 2020-03-15 15:00:00 | 2020-03-16 21:00:00 |       33 | 4.58 |      29.73 |

\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(``p``, recursive ``=`` ``TRUE``)`

Duration includes the final three-hour interval. The cumulative column
gives the sum of the excess heights multiplied by the sampling interval
in hours. An episode that continues beyond the last observation has an
incomplete duration.
