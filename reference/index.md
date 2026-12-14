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
  : Locate the example NetCDF files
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
  [`zarr_import_tile()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md)
  [`zarr_finish()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md)
  : Divide a delayed calculation among independent R processes
- [`zarr_compare_layouts()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_compare_layouts.md)
  : Estimate when a second chunk layout saves time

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

## Data quality and statistics

- [`zarr_where()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_where.md)
  [`zarr_coverage()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_where.md)
  : Select observations according to a quality flag or measurement
- [`zarr_reindex()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reindex.md)
  : Make gaps in a coordinate sequence explicit
- [`zarr_weighted()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_weighted.md)
  : Average measurements over uneven areas or layers
- [`zarr_seasons()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md)
  [`zarr_group_by()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md)
  [`zarr_resample()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md)
  [`zarr_climatology()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md)
  [`zarr_anomaly()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md)
  [`zarr_deseason()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md)
  [`zarr_standardise()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md)
  [`zarr_open_climatology()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_seasons.md)
  : Compare observations with the seasonal cycle
- [`zarr_rolling()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_rolling.md)
  [`zarr_shift()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_rolling.md)
  [`zarr_diff()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_rolling.md)
  [`zarr_cumsum()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_rolling.md)
  [`zarr_cummax()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_rolling.md)
  : Summarise moving windows and compare successive samples
- [`zarr_fill_na()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_fill_na.md)
  [`zarr_smooth()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_fill_na.md)
  [`zarr_coarsen()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_fill_na.md)
  : Fill short gaps or smooth a series in observation order
- [`zarr_quantile()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_quantile.md)
  [`zarr_idxmax()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_quantile.md)
  [`zarr_idxmin()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_quantile.md)
  : Estimate percentiles and locate extremes
- [`zarr_events()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_events.md)
  : Find consecutive observations above or below a threshold
- [`zarr_trend()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_trend.md)
  [`zarr_cor()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_trend.md)
  [`zarr_crosscor()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_trend.md)
  [`zarr_apply_dim()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_trend.md)
  : Estimate trends and associations on a grid

## Collections and dimensions

- [`zarr_open_many()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open_many.md)
  [`zarr_concat()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open_many.md)
  [`zarr_combine()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open_many.md)
  [`zarr_merge()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open_many.md)
  : Analyse a collection of local files without copying measurements
- [`zarr_rename()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_rename.md)
  [`zarr_assign_coords()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_rename.md)
  [`zarr_sort()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_rename.md)
  [`zarr_mutate()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_rename.md)
  [`zarr_drop()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_rename.md)
  : Edit names and coordinate labels on a delayed view
- [`zarr_stack()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_stack.md)
  [`zarr_unstack()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_stack.md)
  [`zarr_broadcast()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_stack.md)
  [`zarr_expand_dims()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_stack.md)
  [`zarr_squeeze()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_stack.md)
  [`zarr_clip()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_stack.md)
  : Arrange the dimensions of a field

## Water columns and regions

- [`zarr_profile()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_profile.md)
  [`zarr_vertical_interp()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_profile.md)
  [`zarr_isosurface()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_profile.md)
  [`zarr_integrate()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_profile.md)
  [`zarr_differentiate()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_profile.md)
  [`zarr_volume()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_profile.md)
  : Extract profiles and estimate conditions between measured levels
- [`zarr_gradient()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_gradient.md)
  : Calculate northward or eastward gradients per kilometre
- [`zarr_sample()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_sample.md)
  [`zarr_transect()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_sample.md)
  : Match environmental conditions to paired positions and dates
- [`zarr_region_weights()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_region_weights.md)
  [`zarr_zonal()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_region_weights.md)
  : Estimate regional means using the fraction of each cell inside a
  polygon

## Display and memory

- [`zarr_overview()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_overview.md)
  [`zarr_explain()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_overview.md)
  [`zarr_cache()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_overview.md)
  : Inspect a dataset and estimate the memory needed for a calculation
- [`zarr_plot()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plot.md)
  : Plot a map or series from a delayed field
