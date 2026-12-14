# rzarr

R package · Version 3.1.2

## Work with scientific arrays in R

A map of warm days needs one count per location. With rzarr you can
calculate those counts in R while most of the temperature record stays
on disk. Select a region by its coordinates and bring just the results
into memory.

[Why use
rzarr?](https://ajsmit.github.io/rzarr-pages/articles/terminology.md)
[Compare rzarr and
xarray](https://ajsmit.github.io/rzarr-pages/compare/) [Analyse daily
temperatures](https://ajsmit.github.io/rzarr-pages/articles/ostia.md)
[Browse
functions](https://ajsmit.github.io/rzarr-pages/reference/index.md)
[rzarr + heatwave3
tracker](https://ajsmit.github.io/rzarr-pages/tracker.md)

[What changed in
3.1.2?](https://ajsmit.github.io/rzarr-pages/news/index.md) Start with
the [OSTIA
guide](https://ajsmit.github.io/rzarr-pages/articles/ostia.md) to select
a week at one coastal site, estimate memory use and map the number of
warm days across the region. The example works offline. [Compare elapsed
time and peak
memory](https://ajsmit.github.io/rzarr-pages/articles/field-analysis.md)
for R and Python calculations on daily ocean temperatures.

[See how two R processes counted warm days under a shared memory
limit](https://ajsmit.github.io/rzarr-pages/articles/working-memory.md).

Use labelled three- and four-dimensional arrays to analyse gridded
environmental data. Select a depth range, align variables by date and
location or calculate regional statistics without loading an entire
archive. These operations work independently of heatwave3. For marine
heatwaves and cold spells,
[`zarr_heatwaves()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_heatwaves.md)
requires a heatwave3 build that exports `detect_array3()`. With earlier
versions use
[`zarr_detect()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_detect.md)
for NetCDF output.

## Choose how much memory to use for reading

A single map may span many stored chunks. By default rzarr reads
independent chunks concurrently. Use `speed = 0` for one reader or
`speed = 0.5` for an intermediate setting. Control the maximum number
with `workers`. The same controls limit how many temperature histories
heatwave3 analyses concurrently through
[`zarr_heatwaves()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_heatwaves.md).

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`store`` ``<-`` `[`zarr_example`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example.md)`(``)`\
`day`` ``<-`` `[`zarr_read_temperature`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_temperature.md)`(`\
`  ``store``, date_range ``=`` `[`rep`](https://rdrr.io/r/base/rep.html)`(``"2000-02-29"``, ``2``)``, speed ``=`` ``0.5``, workers ``=`` ``4`\
`)`\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(``store``, recursive ``=`` ``TRUE``)`

## Explore the ocean at different depths

[Compare summer and winter temperature
profiles](https://ajsmit.github.io/rzarr-pages/articles/water-column.md)
off western South Africa. The example includes a transect from offshore
waters towards the coast. For a larger calculation, [compare the time
and memory needed in R and
Python](https://ajsmit.github.io/rzarr-pages/articles/four-dimensions.md)
to process all 40 depths in the original ocean record.

## Explore sea conditions off South Africa

[Compare local wind, wind sea and
swell](https://ajsmit.github.io/rzarr-pages/articles/wind-and-waves.md)
at six locations with the labelled dataset functions.

Choose a position by latitude and longitude. Compare significant wave
height with primary swell height at three-hour intervals using the
WAVERYS reanalysis.

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`p`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"waves"``)``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``)`\
`waves`` ``<-`` `[`zarr_read_dataset`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_dataset.md)`(`\
`  ``p``, `[`c`](https://rdrr.io/r/base/c.html)`(``"wave_height"``, ``"swell_height"``)``,`\
`  subset ``=`` `[`list`](https://rdrr.io/r/base/list.html)`(``lat ``=`` ``-``32``, lon ``=`` ``16``)`\
`)`\
[`head`](https://rdrr.io/r/utils/head.html)`(`[`zarr_as_data_frame`](https://ajsmit.github.io/rzarr-pages/reference/zarr_as_array.md)`(``waves``)``)`\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(``p``, recursive ``=`` ``TRUE``)`

## Download the examples

The [water column
guide](https://ajsmit.github.io/rzarr-pages/articles/water-column.md)
uses NOAA GODAS temperatures at 25 depths. The other five files contain
subsets from [AfrOCE](https://afroce.uwc.ac.za/). The [NetCDF
guide](https://ajsmit.github.io/rzarr-pages/articles/netcdf.md)
describes the source grids, attribution and processing. You can open the
files directly in NetCDF software or use
[`zarr_example_netcdf()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)
in R.

| NetCDF file | Measurements | Sampling |
|:---|:---|:---|
| [waves.nc](https://ajsmit.github.io/rzarr-pages/data/waves.nc) | WAVERYS total sea, primary swell and wind sea | Three-hourly, 15 February to 16 March 2020 |
| [wind.nc](https://ajsmit.github.io/rzarr-pages/data/wind.nc) | ERA5 wind speed at 10 m | Daily, 15 February to 16 March 2020 |
| [daily-sst.nc](https://ajsmit.github.io/rzarr-pages/data/daily-sst.nc) | OSTIA sea-surface temperature at six locations | Daily, 15 February to 16 March 2020 |
| [climatology.nc](https://ajsmit.github.io/rzarr-pages/data/climatology.nc) | OSTIA temperature over 64 by 64 cells | Monthly means, 1991 to 2020 |
| [profiles.nc](https://ajsmit.github.io/rzarr-pages/data/profiles.nc) | NOAA GODAS potential temperature at 25 depths | Monthly, 2020 |
| [sst-series.nc](https://ajsmit.github.io/rzarr-pages/data/sst-series.nc) | OSTIA sea-surface temperature for one cell | Daily, 1991 to 2021 |

E.U. Copernicus Marine Service Information, [Global Ocean Waves
Reanalysis](https://doi.org/10.48670/moi-00022). Contains modified
[Copernicus Climate Change Service
information](https://doi.org/10.24381/cds.adbb2d47) 2026.
[OSTIA](https://doi.org/10.5067/GHOST-4RM02) from the UK Met Office via
PO.DAAC.

## Extract an irregular region

[Download the example
shapefile](https://ajsmit.github.io/rzarr-pages/data/shelf.zip) and
follow the [polygon
tutorial](https://ajsmit.github.io/rzarr-pages/articles/polygons.md).
Use
[`zarr_extract()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_extract.md)
with either a Zarr store or a NetCDF file. Choose an array with a
spatial mask or a table of selected grid cells.

## Compare seasonal temperatures

[Map the February and August temperature
difference](https://ajsmit.github.io/rzarr-pages/articles/regridding.md)
at two resolutions. On a long record, use
[`zarr_regrid_store()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_regrid.md)
to create maps in blocks and
[`zarr_mean()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_mean.md)
to calculate an unweighted mean without loading the entire record into
R.

## Choose a guide

- [Start with the illustrated guide to arrays, coordinates and
  chunks](https://ajsmit.github.io/rzarr-pages/articles/terminology.md).
- [Try the first wave
  analysis](https://ajsmit.github.io/rzarr-pages/articles/rzarr.md).
- [Compare storm peaks and release
  benchmarks](https://ajsmit.github.io/rzarr-pages/articles/field-analysis.md).
- [Read arrays and select
  chunks](https://ajsmit.github.io/rzarr-pages/articles/arrays.md) or
  [combine variables in tidy
  tables](https://ajsmit.github.io/rzarr-pages/articles/variables.md).
- [Correct observations and calculate
  summaries](https://ajsmit.github.io/rzarr-pages/articles/updates.md).
- [Convert between NetCDF and
  Zarr](https://ajsmit.github.io/rzarr-pages/articles/netcdf.md) or
  [share labelled data with
  xarray](https://ajsmit.github.io/rzarr-pages/articles/xarray.md).
- [Compare R and Zarr-Python
  calls](https://ajsmit.github.io/rzarr-pages/articles/r-and-python.md).
- [Compare NetCDF and Zarr
  timings](https://ajsmit.github.io/rzarr-pages/articles/performance.md)
  for arrays, tables and heatwave analyses. [Download the benchmark
  scripts and
  measurements](https://ajsmit.github.io/rzarr-pages/data/benchmarks.zip).
- [Analyse daily temperatures with
  heatwave3](https://ajsmit.github.io/rzarr-pages/articles/heatwave3.md).

[Download the full function reference
(PDF)](https://ajsmit.github.io/rzarr-pages/rzarr-reference.pdf)

## Installation

The website provides the documentation and example files. The package
source is in a private repository. With repository access, download
`rzarr_3.1.2.tar.gz` from the GitHub release. Install GDAL 3.11 or later
with the Zarr driver and development headers. Sharded arrays require
GDAL 3.13 or later. Run the following commands from the download folder.

\
[`install.packages`](https://rdrr.io/r/utils/install.packages.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``"Rcpp"``, ``"jsonlite"``, ``"filelock"``, ``"ncdf4"``)``)`\
[`install.packages`](https://rdrr.io/r/utils/install.packages.html)`(``"rzarr_3.1.2.tar.gz"``, repos ``=`` ``NULL``, type ``=`` ``"source"``)`

Run `zarr_backend(netcdf = TRUE)` to check your GDAL installation and
the available compression libraries. The first tutorial uses the bundled
data and works offline.
