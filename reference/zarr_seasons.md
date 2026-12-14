# Compare observations with the seasonal cycle

A monthly climatology combines all Januaries, all Februaries and so on.
In contrast, a monthly time series keeps January in each year separate.
An anomaly is the observation minus its seasonal reference.

## Usage

``` r
zarr_seasons(...)

zarr_group_by(
  x,
  labels,
  time = "time",
  statistic = "mean",
  na.rm = TRUE,
  workers = getOption("rzarr.workers", 1L),
  block_cells = block_limit(workers)
)

zarr_resample(
  x,
  by = "month",
  time = "time",
  statistic = "mean",
  na.rm = TRUE,
  workers = getOption("rzarr.workers", 1L),
  block_cells = block_limit(workers)
)

zarr_climatology(
  x,
  by = "month",
  baseline = NULL,
  time = "time",
  statistic = "mean",
  na.rm = TRUE,
  workers = getOption("rzarr.workers", 1L),
  block_cells = NULL,
  prob = NULL,
  destination = NULL,
  resume = FALSE
)

zarr_anomaly(
  x,
  climatology = NULL,
  by = "month",
  baseline = NULL,
  time = "time",
  na.rm = TRUE,
  workers = getOption("rzarr.workers", 1L),
  block_cells = block_limit(workers)
)

zarr_deseason(
  x,
  climatology = NULL,
  by = "month",
  baseline = NULL,
  time = "time",
  na.rm = TRUE,
  workers = getOption("rzarr.workers", 1L),
  block_cells = block_limit(workers)
)

zarr_standardise(
  x,
  by = "month",
  baseline = NULL,
  time = "time",
  na.rm = TRUE,
  workers = getOption("rzarr.workers", 1L),
  block_cells = block_limit(workers)
)

zarr_open_climatology(store)
```

## Arguments

- ...:

  Named vectors of month numbers, with each month assigned once.
  December and January may belong to the same season.

- x:

  A delayed field on a labelled grid.

- labels:

  One complete group label per position on `time`.

- time:

  Name of the time axis. Calendar grouping accepts dates, UTC times and
  ISO year-month-day labels on model calendars.

- statistic:

  One statistic for a climatology. For grouping and resampling, supply
  one or more names accepted by
  [`zarr_reduce()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md).

- na.rm:

  Omit missing values when computing the reference.

- workers:

  Maximum number of threads when computing the grouped statistics or
  fitting the seasonal reference. For a delayed anomaly, choose the
  thread limit again in
  [`zarr_reduce()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md).

- block_cells:

  Maximum number of measurements per input block.

- by:

  For climatologies use `"month"`, `"day"` (month and day), `"season"`
  (December to February, March to May, June to August and September to
  November), or a `zarr_seasons()` definition. For resampling use
  `"day"`, `"month"` or `"year"`.

- baseline:

  Inclusive pair of dates for the reference period. The default uses the
  selected record.

- prob:

  For `statistic = "quantile"`, give distinct probabilities from zero to
  one. Use 0.9 for the local 90th percentile or `c(0.1, 0.9)` for both
  tails in one pass.

- destination:

  Optional new local Zarr path. Write the climatology in spatial blocks
  and return delayed fields. The default keeps the entire result in R.

- resume:

  Use `TRUE` to continue an interrupted calculation at the same
  destination. Keep the source, selection, block size and calculation
  settings unchanged.

- climatology:

  Optional reference calculated with `zarr_climatology()`.

- store:

  A completed climatology directory to reopen.

## Value

Grouping and resampling return labelled summaries in memory. One
probability returns one labelled reference. Several return a list named
by probability in the requested order. Select one reference before
calculating anomalies, e.g. `refs[["0.9"]]`. A disk calculation and
`zarr_open_climatology()` return delayed fields with the same
probability names. Use
[`zarr_collect()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)
on a selection to inspect values. Anomalies, deseasoned and standardised
values remain delayed. `zarr_seasons()` returns a named month mapping.

## Details

Each valid observation contributes equally. February 29 forms a separate
day. Missing reference groups give missing anomalies. Check sample
counts before comparing incomplete periods. Standardised anomalies
divide by the sample standard deviation for the same period. Zero or
undefined dispersion gives a missing value.

With `destination`, use a single stored Zarr or NetCDF field. For
combined expressions, save the input with
[`zarr_cache()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_overview.md)
first. Each spatial block must fit complete selected time series and
their reference values.
[`zarr_explain()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_overview.md)
accepts the same destination for a plan without writing data. The output
is a format 2 Zarr group. Provide space for the reference arrays on
disk.

Incomplete results remain in a sibling directory ending in `.partial`.
Keep the source unchanged. Resumption compares the source path, file
sizes and modification times, then checks the completed output chunks.
The final directory appears only after all blocks have been written. A
completed store is never overwritten. Use `zarr_open_climatology()` to
reuse the references in a new session.

A saved reference retains its grouping and source variable in `$cycle`,
together with the units, calendar when known, selected dates, baseline
range, statistic, probability and missing-value policy. Check that the
reference describes the same physical quantity as the observations. For
a percentile, each block must also fit one complete selected time
series. The calculation uses
[`stats::quantile()`](https://rdrr.io/r/stats/quantile.html) type 7
within each calendar group. Daily percentiles use only the same month
and day in each year. For marine heatwaves, use
[`zarr_heatwaves()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_heatwaves.md)
for the moving seasonal window and event criteria.

A supplied reference can have a different dimension order or reversed
coordinates on the same grid. Reducing departures from a stored Zarr
field uses the matching seasonal value at each position. A precomputed
reference permits one pass over the study period. Estimating the
reference requires an additional pass over the baseline. Standardisation
estimates both the mean and spread in that pass.

## See also

- **Getting started** [Package
  overview](https://ajsmit.github.io/rzarr-pages/reference/rzarr-package.md),
  [`zarr_backend()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_backend.md),
  [`zarr_available()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_available.md).

- **Store structure**
  [`zarr_create()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create.md),
  [`zarr_group()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_group.md),
  [`zarr_list()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_list.md).

- **Metadata**
  [`zarr_info()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_info.md),
  [`zarr_set_attrs()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_set_attrs.md),
  [`zarr_consolidate()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_consolidate.md).

- **Array values**
  [`zarr_read()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read.md),
  [`zarr_write()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_write.md),
  [`zarr_select()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_select.md).

- **Array shape**
  [`zarr_create_array()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create_array.md),
  [`zarr_resize()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_resize.md),
  [`zarr_append()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_append.md).

- **Daily records**
  [`zarr_read_temperature()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_temperature.md),
  [`zarr_append_temperature()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_append_temperature.md).

- **Station series**
  [`zarr_read_stations()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_stations.md).

- **Heatwave analysis**
  [`zarr_to_netcdf()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_to_netcdf.md),
  [`zarr_detect()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_detect.md).

- **Example data**
  [`zarr_example()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example.md),
  [`zarr_example_netcdf()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md),
  [sst_grid](https://ajsmit.github.io/rzarr-pages/reference/sst_grid.md),
  [sst_axes](https://ajsmit.github.io/rzarr-pages/reference/sst_grid.md).

- **Open stores**
  [`zarr_open()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open.md),
  [`zarr_close()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open.md),
  [`zarr_variables()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_variables.md).

- **Coordinates**
  [`zarr_dimensions()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_variables.md),
  [`zarr_coords()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_coords.md).

- **Scientific data**
  [`zarr_read_variable()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md),
  [`zarr_read_dataset()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_dataset.md).

- **R objects**
  [`zarr_as_array()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_as_array.md),
  [`zarr_as_data_frame()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_as_array.md).

- **Append fields**
  [`zarr_append_variable()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_append_dataset.md),
  [`zarr_append_dataset()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_append_dataset.md).

- **Updates and summaries**
  [`zarr_assign()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_assign.md),
  [`zarr_apply()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_apply.md).

- **Copying**
  [`zarr_copy()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_copy.md),
  [`zarr_rechunk()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_copy.md).

- **Import**
  [`zarr_from_netcdf()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md).

- **Polygon extraction**
  [`zarr_extract()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_extract.md).

- **New grids**
  [`zarr_interpolate()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_interpolate.md),
  [`zarr_regrid()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_regrid.md),
  [`zarr_regrid_store()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_regrid.md).

- **Calendar summaries**
  [`zarr_aggregate_time()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_aggregate_time.md).

- **Whole-array mean**
  [`zarr_mean()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_mean.md).

- **Dimension summaries**
  [`zarr_reduce()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md).

- **Delayed fields**
  [`zarr_lazy()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md),
  [`zarr_filter()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md),
  [`zarr_collect()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md),
  [`zarr_compute()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md).

- **Event tables**
  [`zarr_heatwaves()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_heatwaves.md).

- **Spatial sampling**
  [`zarr_remap()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_remap.md),
  [`zarr_cell_area()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_cell_area.md).

- **Labelled datasets**
  [`zarr_dataset()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md),
  [`zarr_sel()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md),
  [`zarr_isel()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md),
  [`zarr_align()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_align.md),
  [`zarr_transpose()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_align.md).

- **Distributed calculations**
  [`zarr_plan()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md),
  [`zarr_run_tile()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md),
  [`zarr_finish()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md).

- **Data quality**
  [`zarr_where()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_where.md),
  [`zarr_coverage()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_where.md),
  [`zarr_reindex()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reindex.md).

- **Area and depth**
  [`zarr_weighted()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_weighted.md).

- **Seasonal variation** `zarr_seasons()`, `zarr_climatology()`,
  `zarr_anomaly()`.

- **Seasonal variation** `zarr_group_by()`, `zarr_resample()`,
  `zarr_standardise()`.

- **Seasonal variation** `zarr_deseason()`.

- **Moving windows**
  [`zarr_rolling()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_rolling.md),
  [`zarr_diff()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_rolling.md),
  [`zarr_shift()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_rolling.md).

- **Moving windows**
  [`zarr_cumsum()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_rolling.md),
  [`zarr_cummax()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_rolling.md),
  [`zarr_fill_na()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_fill_na.md).

- **Moving windows**
  [`zarr_coarsen()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_fill_na.md),
  [`zarr_smooth()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_fill_na.md).

- **Extremes and events**
  [`zarr_quantile()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_quantile.md),
  [`zarr_idxmax()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_quantile.md),
  [`zarr_idxmin()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_quantile.md).

- **Extremes and events**
  [`zarr_events()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_events.md).

- **File collections**
  [`zarr_open_many()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open_many.md),
  [`zarr_concat()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open_many.md),
  [`zarr_combine()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open_many.md).

- **File collections**
  [`zarr_merge()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open_many.md),
  [`zarr_rename()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_rename.md),
  [`zarr_assign_coords()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_rename.md).

- **File collections**
  [`zarr_sort()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_rename.md),
  [`zarr_mutate()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_rename.md),
  [`zarr_drop()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_rename.md).

- **Trends and associations**
  [`zarr_trend()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_trend.md),
  [`zarr_cor()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_trend.md),
  [`zarr_crosscor()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_trend.md).

- **Trends and associations**
  [`zarr_apply_dim()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_trend.md).

- **Water columns and regions**
  [`zarr_profile()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_profile.md),
  [`zarr_volume()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_profile.md),
  [`zarr_integrate()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_profile.md).

- **Water columns and regions**
  [`zarr_vertical_interp()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_profile.md),
  [`zarr_isosurface()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_profile.md),
  [`zarr_differentiate()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_profile.md).

- **Water columns and regions**
  [`zarr_gradient()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_gradient.md),
  [`zarr_sample()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_sample.md),
  [`zarr_transect()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_sample.md).

- **Water columns and regions**
  [`zarr_region_weights()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_region_weights.md),
  [`zarr_zonal()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_region_weights.md).

- **Display and memory**
  [`zarr_overview()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_overview.md),
  [`zarr_explain()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_overview.md),
  [`zarr_cache()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_overview.md).

- **Display and memory**
  [`zarr_plot()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plot.md),
  [`zarr_stack()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_stack.md),
  [`zarr_unstack()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_stack.md).

- **Display and memory**
  [`zarr_expand_dims()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_stack.md),
  [`zarr_squeeze()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_stack.md),
  [`zarr_broadcast()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_stack.md).

- **Display and memory**
  [`zarr_clip()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_stack.md).

## Examples

``` r
p <- zarr_example()
x <- zarr_dataset(p)$sea_surface_temperature
ref <- zarr_climatology(x, baseline = c("2000-01-01", "2002-12-31"))
departures <- zarr_anomaly(x, ref)
zarr_reduce(departures, along = "time", statistic = "max", na.rm = TRUE)
#> $data
#>          [,1]     [,2]     [,3]
#> [1,] 4.055333 4.018000 4.100556
#> [2,] 4.061333 4.014556       NA
#> 
#> $coords
#> $coords$lat
#> [1] -31 -32
#> 
#> $coords$lon
#> [1] 16 17 18
#> 
#> 
#> $dimensions
#> [1] "lat" "lon"
#> 
#> $name
#> [1] "sea_surface_temperature_max"
#> 
#> $units
#> [1] "degree_Celsius"
#> 
#> $attributes
#> $attributes$units
#> [1] "degree_Celsius"
#> 
#> 
#> attr(,"class")
#> [1] "rzarr_variable"
days <- zarr_reduce(departures > 2, along = "time",
                    statistic = c("count", "sum"), na.rm = TRUE, workers = 4)
days$sum$data
#>      [,1] [,2] [,3]
#> [1,]   10   10   10
#> [2,]   10   10    0
refs <- zarr_climatology(x, statistic = "quantile", prob = c(0.1, 0.9))
high <- refs[["0.9"]]
zarr_reduce(zarr_anomaly(x, high) > 0, along = "time",
            statistic = c("count", "sum"), na.rm = TRUE)
#> $count
#> $data
#>      [,1] [,2] [,3]
#> [1,] 1460 1461 1461
#> [2,] 1461 1461    0
#> 
#> $coords
#> $coords$lat
#> [1] -31 -32
#> 
#> $coords$lon
#> [1] 16 17 18
#> 
#> 
#> $dimensions
#> [1] "lat" "lon"
#> 
#> $name
#> [1] "sea_surface_temperature_count"
#> 
#> $units
#> [1] "1"
#> 
#> $attributes
#> $attributes$units
#> [1] "1"
#> 
#> 
#> attr(,"class")
#> [1] "rzarr_variable"
#> 
#> $sum
#> $data
#>      [,1] [,2] [,3]
#> [1,]  146  147  143
#> [2,]  144  149    0
#> 
#> $coords
#> $coords$lat
#> [1] -31 -32
#> 
#> $coords$lon
#> [1] 16 17 18
#> 
#> 
#> $dimensions
#> [1] "lat" "lon"
#> 
#> $name
#> [1] "sea_surface_temperature_sum"
#> 
#> $units
#> [1] "1"
#> 
#> $attributes
#> $attributes$units
#> [1] "1"
#> 
#> 
#> attr(,"class")
#> [1] "rzarr_variable"
#> 
out <- tempfile(fileext = ".zarr")
zarr_climatology(x, "day", statistic = "quantile", prob = c(0.1, 0.9),
                 destination = out)
#> $`0.1`
#> Delayed field quantile_1 
#>  time = 366, lat = 2, lon = 3 
#>  Single field with 0 subsequent scalar operations
#> 
#> $`0.9`
#> Delayed field quantile_2 
#>  time = 366, lat = 2, lon = 3 
#>  Single field with 0 subsequent scalar operations
#> 
bounds <- zarr_open_climatology(out)
zarr_reduce(zarr_anomaly(x, bounds[["0.9"]]) > 0, along = "time",
            statistic = "sum", na.rm = TRUE)
#> $data
#>      [,1] [,2] [,3]
#> [1,]  361  360  361
#> [2,]  363  360    0
#> 
#> $coords
#> $coords$lat
#> [1] -31 -32
#> 
#> $coords$lon
#> [1] 16 17 18
#> 
#> 
#> $dimensions
#> [1] "lat" "lon"
#> 
#> $name
#> [1] "sea_surface_temperature_sum"
#> 
#> $units
#> [1] "1"
#> 
#> $attributes
#> $attributes$units
#> [1] "1"
#> 
#> 
#> attr(,"class")
#> [1] "rzarr_variable"
unlink(c(p, out), recursive = TRUE)
```
