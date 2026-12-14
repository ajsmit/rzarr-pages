# Inspect a dataset and estimate the memory needed for a calculation

Inspect axis lengths, units and coordinate ranges before collecting a
large field. A block is the part processed at one time. A chunk is the
part stored together on disk.

## Usage

``` r
zarr_overview(x)

zarr_explain(
  x,
  workers = getOption("rzarr.workers", 1L),
  block_cells = block_limit(workers),
  along = NULL,
  statistic = "mean",
  by = NULL,
  probs = 0.5,
  baseline = NULL,
  destination = NULL
)

zarr_cache(x, destination, block_cells = block_limit())
```

## Arguments

- x:

  A delayed field. `zarr_overview()` also accepts a dataset.

- workers:

  Maximum threads for native reductions. Reductions default to one
  worker.
  [`zarr_read()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read.md)
  describes the separate concurrent read policy. Stored fields with a
  seasonal reference can use several threads. Other combined expressions
  run one block at a time within each R process.

- block_cells:

  Maximum number of measurements in an ordinary transfer. Overrides the
  default estimate from `options(rzarr.memory = "256 MB")`. By default a
  block contains at most one million measurements.

- along, statistic, by:

  Supply any of these arguments to plan the corresponding
  [`zarr_reduce()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)
  calculation before reading measurements. For `statistic = "quantile"`,
  omit `by` to plan
  [`zarr_quantile()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_quantile.md).
  Supply a calendar grouping such as `by = "month"` to plan a percentile
  reference from
  [`zarr_climatology()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md).
  The default axis is time.

- probs:

  Probabilities for the percentile plan. Use the same values in the
  `prob` argument of
  [`zarr_climatology()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md).

- baseline:

  Optional date range for a percentile climatology.

- destination:

  New Zarr directory for a reusable decoded result. In `zarr_explain()`,
  supplying a destination plans a disk-backed
  [`zarr_climatology()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md)
  calculation without creating files. The default grouping is monthly.
  Use `along` to specify the time axis. `output_bytes` is the
  uncompressed numeric size on disk. `output_block_bytes` is the largest
  output block in memory.

## Value

`zarr_overview()` returns one row per variable and axis.
`zarr_explain()` returns a list describing an ordinary reduction,
including the bytes required to collect the selected double array. An
ordinary reduction plan prints a summary with memory sizes in binary
units. Use `print(plan, details = TRUE)` for the complete list, or
`plan$working_bytes` for the estimated working memory in bytes. A
specific reduction plan includes the number of selected blocks, the
thread allocation and the dimensions of each result. The field
`output_bytes` counts the numeric values in all requested results. The
plan reports additional running statistics in `accumulator_bytes` and a
directly matched seasonal reference in `reference_bytes`.
`input_buffer_bytes` covers one decoded block per active thread for
native reductions. `read_reserve_bytes` allows three uncompressed chunks
per concurrent read for input, decoding and decompression. Actual
allocations depend on the driver and compression method. For native
reductions, `row_buffer_bytes` allows for the temporary arrays used to
update neighbouring sites together across all active threads. The
estimate in `working_bytes` includes these buffers. Combined expressions
evaluated in R report `NA` for unknown costs.

Regular percentile selections reuse one input matrix. The field
`read_workers_at_most` limits simultaneous reads. `scratch_bytes` allows
for group indices and samples, and `output_copy_bytes` for separating or
reordering an in-memory result. The estimate uses the larger of the
general allowance and the combined buffer sizes. Do not add the read
reserve to `working_bytes` a second time. A warning precedes calculation
if the estimated request still exceeds `rzarr.memory` with one reading
thread. `zarr_cache()` writes a local copy and returns a delayed field.
Remove that directory when the calculation is complete.

## Details

The memory option accepts bytes or a size such as `"1 GiB"`. It allows
64 bytes per position per worker for eight double arrays. This is a
planning allowance. The operating system measures total resident memory,
which also includes R, GDAL, decompression buffers, coordinates and
results. Full-series calculations require a complete series per site.
Neighbourhoods can extend beyond block boundaries. For a hard limit use
a job scheduler or an operating system limit.

Percentile workers share one input block. The plan reserves space for
the results, any reshaping, group indices and a sample per worker. It
allows 64 bytes per input position from the remaining budget. An
explicit `block_cells` can further restrict the block size. Without a
memory setting, the default limit is one million input values. If one
series and the results exceed the allowance, choose a smaller region or
increase `rzarr.memory`.

For percentiles, `series_per_block` is the largest number of sites
processed together. `working_bytes` estimates space for the calculation.
Each block that overlaps a stored chunk adds one to `chunk_visits`.
`repeated_visits` counts requests beyond the first per chunk. Caching
and absent chunks affect how many bytes reach the disk. Visits are
unknown for irregular selections and combined or derived fields. The
general block calculation remains available.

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

- **Seasonal variation**
  [`zarr_seasons()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md),
  [`zarr_climatology()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md),
  [`zarr_anomaly()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md).

- **Seasonal variation**
  [`zarr_group_by()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md),
  [`zarr_resample()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md),
  [`zarr_standardise()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md).

- **Seasonal variation**
  [`zarr_deseason()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md).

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

- **Display and memory** `zarr_overview()`, `zarr_explain()`,
  `zarr_cache()`.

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
ocean <- zarr_dataset(p)
zarr_overview(ocean)
#>                  variable          units axis length      first       last
#> 1 sea_surface_temperature degree_Celsius time   1461 2000-01-01 2003-12-31
#> 2 sea_surface_temperature degree_Celsius  lat      2        -31        -32
#> 3 sea_surface_temperature degree_Celsius  lon      3         16         18
zarr_explain(ocean$sea_surface_temperature, block_cells = 1000)
#> $dimensions
#> time  lat  lon 
#> 1461    2    3 
#> 
#> $collect_bytes
#> [1] 70128
#> 
#> $block
#> time  lat  lon 
#>  101    2    3 
#> 
#> $block_count
#> [1] 15
#> 
#> $workers_at_most
#> [1] 1
#> 
#> $allowance_bytes
#> [1] 38784
#> 
zarr_explain(ocean$sea_surface_temperature > 20, along = "time",
             statistic = c("count", "sum"), workers = 4)
#> Selected dimensions: time 1461, lat 2, lon 3
#> Results: count, sum (lat 2, lon 3)
#> Blocks: 8   Maximum threads: 1
#> Estimated working memory: 16.58 KiB
#> Numeric output: 96 bytes
#> Full selection as an R array: 68.48 KiB
#> R session and library memory are additional.
#> For byte counts, save the result as plan and use print(plan, details = TRUE).
zarr_explain(ocean$sea_surface_temperature, statistic = "quantile",
             by = "month", probs = c(0.1, 0.9))
#> $along
#> [1] "time"
#> 
#> $probabilities
#> [1] 0.1 0.9
#> 
#> $series_length
#> [1] 1461
#> 
#> $series_per_block
#> [1] 6
#> 
#> $blocks
#> [1] 1
#> 
#> $block_shape
#> time  lat  lon 
#> 1461    2    3 
#> 
#> $worker_limit
#> [1] 1
#> 
#> $distinct_chunks
#> [1] 8
#> 
#> $chunk_visits
#> [1] 8
#> 
#> $repeated_visits
#> [1] 0
#> 
#> $output_bytes
#> [1] 1152
#> 
#> $input_buffer_bytes
#> [1] 70128
#> 
#> $read_workers_at_most
#> [1] 1
#> 
#> $read_reserve_bytes
#> [1] 7236
#> 
#> $scratch_bytes
#> [1] 12680
#> 
#> $output_copy_bytes
#> [1] 1152
#> 
#> $working_bytes
#> [1] 576008
#> 
#> $guidance
#> [1] "Each selected chunk contributes to one block."
#> 
unlink(p, recursive = TRUE)
```
