# Changelog

## rzarr 3.1.0

- Choose how much memory to use for simultaneous reads with `speed` and
  `workers`. The default favours speed. A value of zero uses one reader.
- Independent GDAL readers fill disjoint regions of one R array.
  Aligned, unpacked temperatures retain their original buffer. Packed
  temperatures are decoded in one compiled pass.
- [`zarr_heatwaves()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_heatwaves.md)
  can analyse complete histories concurrently. Results retain the same
  spatial and event order at every setting.

## rzarr 3.0.0

- Inspect, rearrange and plot labelled fields. Plan working memory and
  reuse complete NetCDF map layers during reductions.

## rzarr 2.9.0

- Sample tracks, interpolate depth profiles, follow transects and reuse
  fractional polygon areas across fields.

## rzarr 2.8.0

- Fit trends in C++, calculate paired and lagged correlations and apply
  custom R functions to whole series.

## rzarr 2.7.0

- Read matching NetCDF and Zarr collections in blocks, merge fields and
  define calculated variables before writing a dataset.

## rzarr 2.6.0

- Calculate exact percentiles and identify the dates and durations of
  extreme conditions on a grid.

## rzarr 2.5.0

- Smooth fields, compare neighbouring dates, accumulate exposure and
  interpolate short gaps. Reuse the count output in C++ to reduce memory
  use.

## rzarr 2.4.0

- Calculate recurring climatologies and delayed anomalies, define
  seasons across December and group observations by label.

## rzarr 2.3.0

- Calculate weighted means, sums, standard deviations and valid areas in
  C++. Explore monthly GODAS temperatures at 25 depths.

## rzarr 2.2.0

- Mask measurements, make missing dates explicit and calculate the
  fraction of valid observations on labelled grids of any rank.

## rzarr 2.1.0

- Combine delayed fields and labelled reference maps in arithmetic and
  comparisons. Each input retains its coordinate order and packing
  rules.
- Reduce memory use when collecting decoded data and calculating annual
  statistics. Use `report = TRUE` in
  [`zarr_reduce()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)
  to check thread use.
- Use
  [`zarr_plan()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md),
  [`zarr_run_tile()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md)
  and
  [`zarr_finish()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_plan.md)
  to compute separate tiles or combine partial summaries across R
  processes.
- Compare map and series layouts in the illustrated timing guide. The
  terminology vignette uses wave records to explain chunks, coordinates
  and delayed calculations.

## rzarr 2.0.0

- Open several fields with
  [`zarr_dataset()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md).
  Select labels or positions using
  [`zarr_sel()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)
  and
  [`zarr_isel()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)
  before reading measurements.
- Match labels with
  [`zarr_align()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_align.md),
  change axis order with
  [`zarr_transpose()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_align.md)
  and use arithmetic on labelled variables with shared axes.
- Calculate six statistics in one pass with
  `zarr_reduce(statistic = "summary")`. Selected fields skip blocks
  outside the requested positions. Independent tiles can run in
  parallel.
- Compare wind sea and primary swell with daily wind speed at six sites
  in the new wind and waves tutorial.

## rzarr 1.7.0

- Compute both horizontal dimensions together in C++. Use `workers` in
  [`zarr_regrid()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_regrid.md)
  or
  [`zarr_regrid_store()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_regrid.md)
  for concurrent processing.
- Sample curvilinear or projected grids with
  [`zarr_remap()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_remap.md)
  and inspect the distance to each source centre. Weight regional means
  on geographic grids with
  [`zarr_cell_area()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_cell_area.md).

## rzarr 1.6.0

- Detect heatwaves and cold spells directly from Zarr with
  [`zarr_heatwaves()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_heatwaves.md).
  The single-cell code is adapted from heatwave3 1.6.4. Each spatial
  tile retains the full temperature history.
- Compare event duration and intensity in a 31-year OSTIA record.

## rzarr 1.5.0

- Use arithmetic, comparisons and range filters on delayed fields.
  Collect selected coordinates, calculate a summary or save a new store.
- Compare the frequency of high seas with a fixed height criterion using
  the WAVERYS reanalysis.

## rzarr 1.4.0

- Calculate means, sums, extrema, sample standard deviations and valid
  counts along named axes with
  [`zarr_reduce()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md).
  Group daily or subdaily observations into calendar periods while
  reading the array in blocks.
- Compare peak wave heights at six locations and reproduce the time and
  memory measurements in the field analysis guide.

## rzarr 1.3.0

- Calculate an unweighted mean with
  [`zarr_mean()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_mean.md)
  in C++ using one or more workers. Compare elapsed time and peak memory
  against Zarr-Python in the performance guide.
- Interpolate labelled measurements with
  [`zarr_interpolate()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_interpolate.md)
  and calculate calendar summaries with
  [`zarr_aggregate_time()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_aggregate_time.md).
- Change geographic grid spacing with
  [`zarr_regrid()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_regrid.md)
  or process long archives in blocks with
  [`zarr_regrid_store()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_regrid.md).
- Map monthly OSTIA temperatures from 1991 to 2020 and compare wave
  components with wind speed. The heatwave guide shows temperatures,
  seasonal thresholds and event days for 2021.

## rzarr 1.2.0

- Choose the chunk shape for imported variables with the named `chunks`
  argument to
  [`zarr_from_netcdf()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md).
- Compare NetCDF and Zarr reads, full heatwave3 event detection and
  daily classification using OSTIA temperatures. The performance guide
  includes conversion costs, memory limits and the results of five
  timing rounds.

## rzarr 1.1.0

- Use
  [`zarr_extract()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_extract.md)
  to select cells in a polygon from Zarr or NetCDF. The cropped array
  retains a spatial mask. The table includes selected cells even where a
  measurement is missing.
- Use the projected shapefile in the package with the wave reanalysis in
  the polygon tutorial. GDAL transforms the region to geographic
  coordinates.

## rzarr 1.0.0

- Import the four AfrOCE NetCDF examples with
  [`zarr_example_netcdf()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md).
  The files include waves, swell, wind speed and sea-surface
  temperature. Use [`as.array()`](https://rdrr.io/r/base/array.html) or
  [`as.data.frame()`](https://rdrr.io/r/base/as.data.frame.html) with
  individual labelled variables.
- Follow the worked tutorials on labelled data, updates, NetCDF exchange
  and sharing measurements with xarray. The function reference links
  every help topic to all the other topics.

## rzarr 0.5.0

- Exchange numeric variables between local Zarr stores and NetCDF files.
  Set `variables = NULL` for a general export, including packed
  temperatures.
- Replace selected cells and reduce a complete series in blocks. Copy
  groups, change array chunks and opt into shrinking an array.
- Read and write complex values, specify ordered format 3 compressors
  and create sharded arrays with GDAL 3.13 or later.

## rzarr 0.4.0

- Select variables by named coordinates and convert the results to
  arrays or tidy data frames. Append measurements together with a shared
  coordinate.
- Reuse open arrays and extract station series for fields such as wind
  speed. Decode subdaily times and common model calendars.

## rzarr 0.3.1

- Correct missing-value comparisons at stored precision and guard
  unsigned integer conversion. Reject duplicate daily dates and
  recognise UTC origins.
- Reuse GDAL handles for irregular selections and allow a null format 2
  fill.

## rzarr 0.3.0

- Select independent indices, paired observations and masks. Update
  archive attributes, consolidate metadata and append arrays together.
