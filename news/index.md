# Changelog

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
