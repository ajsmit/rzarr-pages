# Estimate a field on another longitude and latitude grid

Use `zarr_regrid()` for a labelled variable in memory. Use
`zarr_regrid_store()` to process a long archive in blocks and save a new
Zarr store. Both use the same weights on each map.

## Usage

``` r
zarr_regrid(
  x,
  lon,
  lat,
  method = c("bilinear", "nearest", "area"),
  axes = c("lat", "lon"),
  na.rm = FALSE,
  workers = 1L
)

zarr_regrid_store(
  store,
  variable,
  destination,
  lon,
  lat,
  method = c("bilinear", "nearest", "area"),
  axes = c("lat", "lon"),
  na.rm = FALSE,
  block_cells = 1000000L,
  workers = 1L
)
```

## Arguments

- x:

  A decoded numeric variable from
  [`zarr_read_variable()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md).

- lon, lat:

  Numeric vectors of destination cell centres in degrees. Use the same
  longitude convention for both grids.

- method:

  `"bilinear"` interpolates between centres. `"nearest"` selects the
  closest coordinate along each axis, choosing the lower coordinate in a
  tie. `"area"` averages cell values in proportion to their overlap with
  a target cell on a sphere.

- axes:

  Names of the latitude and longitude dimensions, in that order.

- na.rm:

  If `TRUE`, divide by the sum of weights for available values. All
  missing contributors give a missing result. By default, any missing
  contributor gives a missing result.

- workers:

  Number of concurrent C++ workers, from 1 to 64. The default runs on
  one thread. Each worker computes separate output cells.

- store:

  Local Zarr path or open store with numeric coordinate arrays.

- variable:

  Name of one numeric measurement in the root group.

- destination:

  New directory for the format 3 result.

- block_cells:

  Maximum number of elements in one input, intermediate or output map
  block. Allow memory for several arrays and codec buffers. Each
  complete map must fit within the limit.

## Value

`zarr_regrid()` returns a labelled variable as in
[`zarr_interpolate()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_interpolate.md).
`zarr_regrid_store()` returns the new path invisibly. The store contains
double precision decoded measurements and coordinate arrays. Other
coordinate axes retain their unpacked values and time units. Auxiliary
variables and global attributes are omitted.

## Details

Use separate strictly monotonic source axes on a geographic grid without
a longitude discontinuity. Centre methods return `NA` beyond the source
centres. Area means require at least two ordered centres along each
source and target axis. Cell edges fall halfway between centres. Outer
edges extend half a spacing, limited by the poles. Overlap weights use
longitude width and the difference in the sine of latitude. Partial
coverage at an outer edge gives `NA`.

Use area means for quantities such as temperature averaged over a cell.
For cell totals, convert to a quantity per unit area first. For
projected or curvilinear grids use
[`zarr_remap()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_remap.md).
For direct NetCDF input, import with
[`zarr_from_netcdf()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)
first.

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
  `zarr_regrid()`, `zarr_regrid_store()`.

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

## Examples

``` r
if (zarr_available(netcdf = TRUE)) {
  p <- zarr_from_netcdf(zarr_example_netcdf("climatology"), tempfile())
  key <- "sea_surface_temperature"
  jan <- zarr_read_variable(p, key, list(month = 1))
  lon <- seq(14.1, 17.1, by = 0.2)
  lat <- seq(-36.9, -33.9, by = 0.2)
  coarse <- zarr_regrid(jan, lon, lat, "area")
  dim(coarse$data)
  q <- zarr_regrid_store(p, key, tempfile(), lon, lat, "area")
  unlink(c(p, q), recursive = TRUE)
}
```
