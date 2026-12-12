# Match coordinates and calculate with labelled arrays

Arrange fields by dimension name and coordinate value before arithmetic.
Use the arithmetic operators directly for matching grids or restrict
both fields to shared labels with `zarr_align()`.

## Usage

``` r
zarr_transpose(x, dimensions = rev(x$dimensions))

zarr_align(x, y, join = c("exact", "inner"))
```

## Arguments

- x, y:

  Two labelled variables such as the results of
  [`zarr_collect()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)
  or
  [`zarr_read_variable()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md).
  Both arrays must fit in memory.

- dimensions:

  Character vector giving each dimension of `x` once, in the desired
  order. The default reverses the dimension order.

- join:

  Use `"exact"` for the same set of labels in any order or `"inner"` to
  retain only labels present in both variables.

## Value

`zarr_transpose()` returns a labelled variable in the requested order.
`zarr_align()` returns a list named `x` and `y`. Shared axes follow the
order and labels of `x`. Additional dimensions of `y` follow the shared
axes. Arithmetic returns one labelled variable.

## Details

Coordinate comparisons require unique complete labels. Matching uses
stored precision. Check the spatial reference and units before combining
fields from separate products. Use
[`zarr_regrid()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_regrid.md)
or
[`zarr_interpolate()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_interpolate.md)
when the centres differ.

The operators `+`, `-`, `*`, `/` and `^` accept a scalar or a second
labelled variable. Shared coordinates must match exactly. The dimensions
of one field must be a subset of the other. A value without a time axis,
such as a long-term mean at each site, applies at every time step.
Adding or subtracting two fields requires matching unit strings.
Products, ratios and powers clear units. Assign the physical units of
the result before interpreting derived quantities.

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
  `zarr_align()`, `zarr_transpose()`.

- **Distributed calculations**
  [`zarr_plan()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md),
  [`zarr_run_tile()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md),
  [`zarr_finish()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md).

## Examples

``` r
if (zarr_available(netcdf = TRUE)) {
  p <- zarr_from_netcdf(zarr_example_netcdf("wind"), tempfile())
  key <- names(zarr_dataset(p))[1]
  wind <- zarr_read_variable(p, key)
  typical <- zarr_reduce(p, key, "time")
  departure <- wind - zarr_transpose(typical)
  head(as.data.frame(departure))
  unlink(p, recursive = TRUE)
}
```
