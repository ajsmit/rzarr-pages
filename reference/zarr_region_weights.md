# Estimate regional means using the fraction of each cell inside a polygon

Build reusable weights for a shapefile or an sf object. Clip the
rectangular cells to each region in an equal-area projection. Retain the
original time, depth and other non-spatial axes.

## Usage

``` r
zarr_region_weights(x, regions, id = NULL)

zarr_zonal(x, regions, id = NULL, na.rm = TRUE, by = NULL)
```

## Arguments

- x:

  Delayed field on a geographic grid with lat and lon axes.

- regions:

  Local polygon file, sf object or saved result of
  `zarr_region_weights()`. Each row represents one region.

- id:

  Optional column with a distinct region label per feature.

- na.rm:

  Omit missing measurements and adjust the denominator.

- by:

  Leave as `NULL` for one regional mean per date and depth. Use
  `"season"`, `"month"` or a
  [`zarr_seasons()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md)
  definition to average regional means over the selected years. Each
  valid time has equal weight. Select complete seasons first to avoid
  partial years.

## Value

`zarr_region_weights()` returns cell areas in square kilometres and grid
coordinates. `zarr_zonal()` returns a data frame with mean, valid area
and fraction of the region within the grid with valid data. For grouped
results, `area_km2` and `coverage` are averages over all selected times,
including times with no valid area. `valid` counts available regional
means out of `observations` selected times.

## Details

Requires sf for constructing weights. Use regional grids between 86
degrees south and north with longitudes from -180 to 180. Split regions
at the antimeridian. Cell edges are halfway between adjacent centres.
Intersection areas use EPSG:6933. Only cells within each bounding
rectangle are candidates. Retain a margin of cells when selecting a grid
before constructing weights.

On a stored Zarr field with dimensions time, lat and lon, regions share
input blocks. The memory allowance in `options(rzarr.memory)` applies to
working buffers. Keep space for polygon weights, the regional series and
R itself. Other fields use one pass per region. With `na.rm = FALSE`, a
missing measurement in a cell with positive area makes the regional mean
and its group mean missing.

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

- **Water columns and regions** `zarr_region_weights()`, `zarr_zonal()`.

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
if (requireNamespace("sf", quietly = TRUE) && zarr_available(netcdf = TRUE)) {
  waves <- zarr_open_many(zarr_example_netcdf("waves"))
  region <- system.file("extdata", "region", "shelf.shp", package = "rzarr")
  head(zarr_zonal(waves$wave_height, region))
}
#>   region                time     mean area_km2 coverage
#> 1      1 2020-02-15 00:00:00 2.367088 28686.95        1
#> 2      1 2020-02-15 03:00:00 2.353700 28686.95        1
#> 3      1 2020-02-15 06:00:00 2.367004 28686.95        1
#> 4      1 2020-02-15 09:00:00 2.379819 28686.95        1
#> 5      1 2020-02-15 12:00:00 2.334555 28686.95        1
#> 6      1 2020-02-15 15:00:00 2.320610 28686.95        1
```
