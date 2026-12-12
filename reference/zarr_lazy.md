# Calculate with a stored field one block at a time

Describe calculations on a numeric Zarr variable before reading its
measurements. Filter values, apply arithmetic, then reduce the result
with
[`zarr_reduce()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md),
collect a selection or write a new array.

## Usage

``` r
zarr_lazy(store, variable, group = "")

zarr_filter(x, lower = -Inf, upper = Inf)

zarr_collect(x, subset = list(), speed = NULL, workers = NULL)

zarr_compute(
  x,
  destination,
  name = x$variable,
  units = x$units,
  block_cells = block_limit(),
  speed = NULL,
  workers = NULL
)
```

## Arguments

- store:

  Local directory containing a Zarr store. When creating a store, choose
  a new path in an existing parent directory.

- variable:

  Name of an array with named dimensions in the selected group.

- group:

  Relative Zarr group path, or `""` for the root.

- x:

  A delayed field returned by `zarr_lazy()` or `zarr_filter()`. Both
  `zarr_collect()` and `zarr_compute()` accept a
  [`zarr_dataset()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md).
  A dataset writes all fields under their existing names and units.

- lower, upper:

  Inclusive bounds in the units of the current expression. Values
  outside the interval become missing. All axes retain their length.

- subset:

  Named list of exact coordinate values or inclusive lower and upper
  bounds. Use source units and ascending bounds even for a descending
  coordinate. Omitted axes retain every position.

- speed:

  Number from 0 to 1 controlling concurrent Zarr reads. Use 0 to
  minimise extra decompression buffers, 0.5 for an intermediate setting,
  or 1 (default) to favour speed. With `NULL`, use
  `options(rzarr.speed = ...)`, falling back to 1. This setting affects
  reading only. See
  [`zarr_read()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read.md)
  for the calculation and memory limits.

- workers:

  Optional upper limit of 1 to 64 simultaneous Zarr readers. With
  `NULL`, use `options(rzarr.workers = ...)` or the automatic limit. For
  several R processes sharing one machine, choose a limit per process.

- destination:

  New format 3 store. Choose a path in an existing directory.

- name:

  Output measurement name. The default uses the source name.

- units:

  Units for the calculated variable. Arithmetic clears units after
  scalar operations or field products, divisions and powers. Set the new
  units when saving. Comparisons have unit one.

- block_cells:

  Upper limit on values per transfer. The result, running counts and
  coordinate vectors must fit in memory. GDAL may decompress a complete
  storage chunk even when a transfer is smaller.

## Value

`zarr_lazy()` and `zarr_filter()` return an `rzarr_lazy` field.
`zarr_collect()` returns a labelled variable or a named list for a
dataset. `zarr_compute()` returns the new store path invisibly.

## Details

A delayed field records the source and operations. Keep the source
unchanged until completing the calculation. Numeric constants work with
`+`, `-`, `*`, `/`, powers and comparisons. Use the field on the left
for powers and comparisons. Supported mathematical functions are
[`abs()`](https://rdrr.io/r/base/MathFun.html),
[`sqrt()`](https://rdrr.io/r/base/MathFun.html),
[`log()`](https://rdrr.io/r/base/Log.html) (natural logarithm) and
[`exp()`](https://rdrr.io/r/base/Log.html). Comparisons give one or
zero. Missing inputs remain missing, so a sum of indicators counts
exceedances when `na.rm = TRUE`.

Combine two delayed fields using the same binary operators or use a
numeric labelled reference from
[`zarr_reduce()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md).
The larger delayed field must contain every dimension of the other
operand. An omitted axis repeats the reference over that axis. Shared
coordinates must be unique, complete and equal in value, even when their
order differs. A single label on a shared axis selects one position. To
apply a map to every date, remove the time axis by summarising over
time.

Scale, offset and missing codes are applied separately to each input.
Addition, subtraction and comparisons of fields require identical unit
strings. Confirm physical units, calendars and spatial reference before
combining sources. Regrid or convert incompatible coordinates first.
Filtering a single value makes the corresponding summary missing unless
you set `na.rm = TRUE`. Check valid counts when omitting values.

Pass a delayed expression directly to
[`zarr_reduce()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)
for a summary or `zarr_compute()` to save the calculated field. Both
evaluate the expression in blocks. The summary must fit in R memory.
`zarr_compute()` writes decoded double-precision values and numeric
dimension coordinates to the root group of a new store.

Use `zarr_collect()` when you need the selected result in R, for
instance to plot a series or fit a model. The selected values and their
coordinates must fit in memory. With a dataset, all selected fields must
fit together. Use
[`zarr_sel()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)
or
[`zarr_isel()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)
first to restrict a large result. Printing a delayed field shows its
dimensions and operations without loading the measurements.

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

- **Delayed fields** `zarr_lazy()`, `zarr_filter()`, `zarr_collect()`,
  `zarr_compute()`.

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
if (zarr_available(netcdf = TRUE)) {
  p <- zarr_from_netcdf(zarr_example_netcdf(), tempfile())
  height <- zarr_lazy(p, "wave_height")
  wind <- zarr_lazy(p, "wind_wave_height")
  swell <- zarr_lazy(p, "swell_height")
  higher <- zarr_reduce(wind > swell, along = "time", statistic = "sum")
  as.data.frame(higher)
  rough <- zarr_reduce(height > 3, along = "time", statistic = "sum")
  as.data.frame(rough)
  as.array(zarr_collect(height, list(lat = -32, lon = 16)))[1:3, , ]
  q <- zarr_compute(height * 100, tempfile(), units = "cm")
  unlink(c(p, q), recursive = TRUE)
}
```
