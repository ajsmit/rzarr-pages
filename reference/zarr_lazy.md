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

zarr_collect(x, subset = list())

zarr_compute(
  x,
  destination,
  name = x$variable,
  units = x$units,
  block_cells = 1000000L
)
```

## Arguments

- store:

  Local directory containing a Zarr store. When creating a store, supply
  a new path in an existing parent directory.

- variable:

  Name of an array with named dimensions in the selected group.

- group:

  Relative Zarr group path, or `""` for the root.

- x:

  A delayed field returned by `zarr_lazy()` or `zarr_filter()`. For
  `zarr_collect()` a
  [`zarr_dataset()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)
  is also accepted.

- lower, upper:

  Inclusive bounds in the units of the current expression. Values
  outside the interval become missing. All axes retain their length.

- subset:

  Named list of exact coordinate values or inclusive lower and upper
  bounds. Use source units and ascending bounds even for a descending
  coordinate. Omitted axes retain every position.

- destination:

  New format 3 store. Supply a path in an existing directory.

- name:

  Output measurement name. The default uses the source name.

- units:

  Units for the calculated variable. Arithmetic clears units because the
  meaning can change. Supply the new units when saving.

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

`zarr_collect()` reads only the selected coordinates into R. Use
`zarr_compute()` when the result is too large for an R array. It copies
numeric coordinate values and writes decoded double-precision results in
bounded blocks. The destination contains the selected variable and its
dimension coordinates in the root group.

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

## Examples

``` r
if (zarr_available(netcdf = TRUE)) {
  p <- zarr_from_netcdf(zarr_example_netcdf(), tempfile())
  height <- zarr_lazy(p, "wave_height")
  rough <- zarr_reduce(height > 3, along = "time", statistic = "sum")
  as.data.frame(rough)
  as.array(zarr_collect(height, list(lat = -32, lon = 16)))[1:3, , ]
  q <- zarr_compute(height * 100, tempfile(), units = "cm")
  unlink(c(p, q), recursive = TRUE)
}
```
