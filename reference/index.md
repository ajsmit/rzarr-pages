# Package index

## Get started

- [`rzarr`](https://ajsmit.github.io/rzarr-pages/reference/rzarr-package.md)
  [`rzarr-package`](https://ajsmit.github.io/rzarr-pages/reference/rzarr-package.md)
  : R access to local Zarr arrays
- [`zarr_backend()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_backend.md)
  : Inspect the compiled GDAL backend
- [`zarr_available()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_available.md)
  : Check whether the Zarr backend is available
- [`zarr_example_netcdf()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)
  : Locate the AfrOCE example NetCDF files
- [`zarr_example()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example.md)
  : Unpack the example temperature store
- [`sst_grid`](https://ajsmit.github.io/rzarr-pages/reference/sst_grid.md)
  [`sst_axes`](https://ajsmit.github.io/rzarr-pages/reference/sst_grid.md)
  : Simulated daily sea-surface temperatures

## Inspect a store

- [`zarr_open()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open.md)
  [`zarr_close()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open.md)
  : Open or close a local Zarr archive
- [`zarr_info()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_info.md)
  : Inspect metadata for a Zarr array or group
- [`zarr_list()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_list.md)
  : List the members of a Zarr group
- [`zarr_variables()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_variables.md)
  [`zarr_dimensions()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_variables.md)
  : Describe variables and dimensions in a group
- [`zarr_coords()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_coords.md)
  : Retrieve coordinate vectors for one variable

## Select and summarise measurements

- [`zarr_dataset()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)
  [`zarr_sel()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)
  [`zarr_isel()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)
  : Open a dataset and select measurements by label or position
- [`zarr_transpose()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_align.md)
  [`zarr_align()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_align.md)
  : Match coordinates and calculate with labelled arrays
- [`zarr_read()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read.md)
  : Read a rectangular block from a Zarr array
- [`zarr_select()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_select.md)
  : Select independent indices, paired cells or a mask
- [`zarr_extract()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_extract.md)
  : Extract a polygon from a Zarr or NetCDF grid
- [`zarr_read_variable()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)
  : Read a labelled scientific variable
- [`zarr_read_dataset()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_dataset.md)
  : Read several variables from one group
- [`zarr_as_array()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_as_array.md)
  [`zarr_as_data_frame()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_as_array.md)
  [`as.array(`*`<rzarr_variable>`*`)`](https://ajsmit.github.io/rzarr-pages/reference/zarr_as_array.md)
  [`as.data.frame(`*`<rzarr_variable>`*`)`](https://ajsmit.github.io/rzarr-pages/reference/zarr_as_array.md)
  : Convert labelled variables to ordinary R arrays or tidy data frames
- [`zarr_read_stations()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_stations.md)
  : Extract station series from a gridded variable
- [`zarr_apply()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_apply.md)
  : Summarise a stored array in blocks
- [`zarr_mean()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_mean.md)
  : Calculate a mean directly from a stored array

## Delayed and distributed calculations

- [`zarr_lazy()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)
  [`zarr_filter()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)
  [`zarr_collect()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)
  [`zarr_compute()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)
  : Calculate with a stored field one block at a time
- [`zarr_reduce()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)
  : Summarise a stored field over named dimensions
- [`zarr_plan()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md)
  [`zarr_run_tile()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md)
  [`zarr_finish()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md)
  : Divide a delayed calculation among independent R processes

## Change the spatial or temporal grid

- [`zarr_remap()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_remap.md)
  : Sample a curved or projected grid at new cell centres
- [`zarr_cell_area()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_cell_area.md)
  : Calculate the surface area of each cell on a geographic grid
- [`zarr_regrid()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_regrid.md)
  [`zarr_regrid_store()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_regrid.md)
  : Estimate a field on another longitude and latitude grid
- [`zarr_interpolate()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_interpolate.md)
  : Interpolate a labelled variable along one or more dimensions
- [`zarr_aggregate_time()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_aggregate_time.md)
  : Summarise a labelled time series over calendar periods

## Create and update an archive

- [`zarr_create()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create.md)
  : Create a local Zarr store
- [`zarr_group()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_group.md)
  : Create a group in a Zarr store
- [`zarr_create_array()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create_array.md)
  : Create a chunked array
- [`zarr_write()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_write.md)
  : Write a rectangular block to a Zarr array
- [`zarr_assign()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_assign.md)
  : Replace selected observations
- [`zarr_set_attrs()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_set_attrs.md)
  : Edit attributes of an existing array or group
- [`zarr_append()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_append.md)
  : Append values along an array dimension
- [`zarr_append_dataset()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_append_dataset.md)
  [`zarr_append_variable()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_append_dataset.md)
  : Append labelled observations to an existing dataset
- [`zarr_resize()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_resize.md)
  : Resize the dimensions of a stored array
- [`zarr_consolidate()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_consolidate.md)
  : Consolidate group metadata
- [`zarr_copy()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_copy.md)
  [`zarr_rechunk()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_copy.md)
  : Copy a group or change the chunk layout of an array

## Exchange files and analyse daily temperatures

- [`zarr_from_netcdf()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)
  : Convert NetCDF variables to a local Zarr store
- [`zarr_to_netcdf()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_to_netcdf.md)
  : Export Zarr variables or a daily heatwave3 grid to NetCDF
- [`zarr_read_temperature()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_temperature.md)
  : Read daily temperatures for an in-memory heatwave analysis
- [`zarr_append_temperature()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_append_temperature.md)
  : Append daily temperature fields and their dates
- [`zarr_detect()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_detect.md)
  : Detect marine heatwaves or cold spells from a Zarr store
- [`zarr_heatwaves()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_heatwaves.md)
  : Detect marine heatwaves or cold spells directly from Zarr
