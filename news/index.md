# Changelog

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
- Use the supplied projected shapefile with the wave reanalysis in the
  polygon tutorial. GDAL transforms the region to geographic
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
  Supply `variables = NULL` for a general export, including packed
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
