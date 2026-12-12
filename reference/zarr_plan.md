# Divide a delayed calculation among independent R processes

Prepare one job on a shared filesystem. Each process writes a separate
result for its assigned tile. After every tile succeeds, one process
assembles a Zarr store or combines summary statistics in tile order.

## Usage

``` r
zarr_plan(
  x,
  directory,
  axis,
  tiles,
  action = c("compute", "summary"),
  na.rm = FALSE,
  name = x$variable,
  units = x$units,
  block_cells = 1000000L
)

zarr_run_tile(directory, tile)

zarr_finish(directory, destination = NULL)
```

## Arguments

- x:

  Delayed numeric field or expression from
  [`zarr_lazy()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md).

- directory:

  For `zarr_plan()`, a new directory for the job. For the other
  functions, the job directory created by `zarr_plan()`. Use a trusted
  directory because the plan contains serialised R objects.

- axis:

  Name of the dimension to divide. Choose a spatial dimension to retain
  complete time histories in each tile.

- tiles:

  Requested number of tasks. The actual count cannot exceed the number
  of processing blocks along `axis`. Check the returned table.

- action:

  Use `"compute"` for a new field or `"summary"` for the six statistics
  returned by
  [`zarr_reduce()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)
  over the split axis.

- na.rm:

  If `TRUE`, omit missing measurements. Otherwise one missing
  measurement makes the result missing. Counts always exclude missing
  data.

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

- tile:

  One positive integer from the `tile` column of the plan.

- destination:

  New Zarr directory for a computed field. Omit for summaries. The
  parent directory must exist.

## Value

`zarr_plan()` returns a data frame with task numbers and inclusive
one-based bounds. `zarr_run_tile()` returns the completed path
invisibly. `zarr_finish()` returns the new store path invisibly for
`"compute"` or a named list of labelled variables for `"summary"`.

## Details

All processes need the same package version and absolute input paths.
Keep the source data and job files unchanged until completion. A
selected field is split in selection order. Boundaries follow the
processing blocks of the primary field. Use one process per tile or
schedule several tiles in sequence. Each process reads its input
independently and writes a temporary result before renaming the result
within the job directory. File locks prevent duplicate writers.

To restart after a failure, run `zarr_run_tile()` again for the same
numbers. Completed tasks return immediately. Call `zarr_finish()` once
after all tasks finish. Allow disk space for both the temporary tiles
and the final store. Remove the job directory after checking the output.

Summary tasks retain counts, extrema, means, sums and sample standard
deviations. The coordinator combines within-tile and between-tile sums
of squares, weighting the means by valid counts. Floating-point rounding
may differ from a single pass. A summary map and the partial maps being
combined must fit in memory. With `na.rm = FALSE` a missing observation
propagates to all statistics except the count. Tile calculations are
elementwise. For events spanning dates use
[`zarr_heatwaves()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_heatwaves.md).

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

- **Distributed calculations** `zarr_plan()`, `zarr_run_tile()`,
  `zarr_finish()`.

## Examples

``` r
if (zarr_available(netcdf = TRUE)) {
  p <- zarr_from_netcdf(zarr_example_netcdf(), tempfile(),
                        chunks = c(time = 31, lat = 1, lon = 1))
  job <- tempfile()
  waves <- zarr_lazy(p, "wave_height")
  tasks <- zarr_plan(waves, job, "time", 2, action = "summary")
  for (i in tasks$tile) zarr_run_tile(job, i)
  as.data.frame(zarr_finish(job)$mean)
  unlink(c(p, job), recursive = TRUE)
}
```
