# Calculate a mean directly from a stored array

Calculate the unweighted arithmetic mean of an entire numeric variable
without constructing an R array. Use
[`zarr_apply()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_apply.md)
for separate series or for statistics that need a custom function.

## Usage

``` r
zarr_mean(
  store,
  name = "",
  na.rm = FALSE,
  decode = TRUE,
  workers = getOption("rzarr.workers", 1L),
  block_cells = 4000000L
)
```

## Arguments

- store:

  Local directory containing a Zarr store. When creating a store, choose
  a new path in an existing parent directory.

- name:

  Relative array path. Use `""` for an array at the store root.

- na.rm:

  Omit missing measurements when `TRUE`. The default returns a missing
  result if any measurement is missing.

- decode:

  Use the decoding rules of
  [`zarr_read_variable()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)
  for missing codes, scale and offset. Use `FALSE` to average stored
  values, including finite fill codes.

- workers:

  Number of independent GDAL datasets to read concurrently. The default
  uses one thread. Each additional thread needs a separate buffer and
  decompression workspace.

- block_cells:

  Maximum number of values per transfer per worker. The default allows
  one block of up to four million values. Smaller blocks may require
  repeated decompression of the same chunk.

## Value

One number in the decoded or stored units. Empty arrays and groups with
no remaining values after omission return `NaN`.

## Details

Single-precision arrays use a single-precision transfer buffer. For
complete chunks of format 3 floating-point arrays with the default
slash-separated keys, little-endian bytes and Zstandard, GDAL
decompresses into the calculation buffer. Other layouts use the
multidimensional driver for the transfer. The compiled calculation
accumulates sums in double precision and applies linear packing once to
the final mean. Floating-point rounding can vary with the order of
summation. Use real floating-point arrays or integer arrays of up to 32
bits. Use
[`zarr_read_variable()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)
for signed integers that represent unsigned values.

The result gives each available measurement the same weight. A regional
mean over longitude and latitude generally requires area weights.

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

- **Whole-array mean** `zarr_mean()`.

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
zarr_mean(p, "sea_surface_temperature", na.rm = TRUE)
#> [1] 16.85412
unlink(p, recursive = TRUE)
```
