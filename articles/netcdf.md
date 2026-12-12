# Exchange AfrOCE data between NetCDF and Zarr

The [water column
guide](https://ajsmit.github.io/rzarr-pages/articles/water-column.md)
illustrates a four-dimensional NOAA reanalysis. The five AfrOCE NetCDF
files contain analyses and reanalyses off the west coast of South
Africa. The data came from [AfrOCE](https://afroce.uwc.ac.za/) on 12
December 2026. All examples run locally. The script `data-raw/netcdf.R`
records four point selections and checks the values against the
corresponding API responses. The monthly maps use the daily fields in
the AfrOCE archive.

The [illustrated guide to the Zarr
directory](https://ajsmit.github.io/rzarr-pages/articles/terminology.html#what-does-the-store-look-like-on-disk)
shows where the coordinates and wave heights in `waves.nc` appear on
disk after conversion.

## Retain the sampling grid

For 15 February to 16 March 2020, the requests used six positions at 15,
16 and 17 degrees east and 32 and 33 degrees south. The products differ
in spatial resolution and time interval. A common request position can
select different centres. Compare the coordinates before joining data.

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`wind`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"wind"``)``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``)`\
`sst`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"daily-sst"``)``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``)`\
[`zarr_coords`](https://ajsmit.github.io/rzarr-pages/reference/zarr_coords.md)`(``wind``, ``"wind_speed"``)``$``lat`

    ## [1] -32 -33

\
[`zarr_coords`](https://ajsmit.github.io/rzarr-pages/reference/zarr_coords.md)`(``sst``, ``"sea_surface_temperature"``)``$``lat`

    ## [1] -31.975 -33.025

\
`tile`` ``<-`` `[`zarr_read_temperature`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_temperature.md)`(``sst``, date_range ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"2020-02-28"``, ``"2020-03-01"``)``)`\
`tile``$``time`

    ## [1] "2020-02-28" "2020-02-29" "2020-03-01"

\
`tile``$``temp``[``, ``1``, ``1``]`

    ## [1] 20.41 20.47 20.30

\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``wind``, ``sst``)``, recursive ``=`` ``TRUE``)`

The two latitudes in the temperature file are 31.975 and 33.025 degrees
south. The wind file uses 32 and 33 degrees south. Each value represents
a native grid cell. The six positions form a sample of the larger
domain.

## Transfer selected variables

Import two wave fields and their shared coordinate variables. The plural
argument `variables` selects general export and retains the original
dimension order. Use a new filename for each output.

\
`keys`` ``<-`` `[`c`](https://rdrr.io/r/base/c.html)`(``"wave_height"``, ``"swell_height"``)`\
`p`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"waves"``)``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``,`\
`                      variables ``=`` ``keys``, format ``=`` ``3``, block_cells ``=`` ``192``)`\
[`zarr_variables`](https://ajsmit.github.io/rzarr-pages/reference/zarr_variables.md)`(``p``)`

    ##           name   dtype                  units   dimensions     shape   chunks
    ## 1          lat float64          degrees_north          lat         2        2
    ## 2          lon float64           degrees_east          lon         3        3
    ## 3 swell_height float64                      m time, la.... 248, 2, 3 31, 2, 3
    ## 4         time float64 hours since 2020-02-15         time       248      124
    ## 5  wave_height float64                      m time, la.... 248, 2, 3 31, 2, 3

\
`copy`` ``<-`` `[`zarr_to_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_to_netcdf.md)`(``p``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``fileext ``=`` ``".nc"``)``, variables ``=`` ``keys``,`\
`                       block_cells ``=`` ``96``)`\
`nc`` ``<-`` ``ncdf4``::`[`nc_open`](https://rdrr.io/pkg/ncdf4/man/nc_open.html)`(``copy``)`\
`from_file`` ``<-`` ``ncdf4``::`[`ncvar_get`](https://rdrr.io/pkg/ncdf4/man/ncvar_get.html)`(``nc``, ``"wave_height"``, collapse_degen ``=`` ``FALSE``)`\
`ncdf4``::`[`nc_close`](https://rdrr.io/pkg/ncdf4/man/nc_close.html)`(``nc``)`\
[`dim`](https://rdrr.io/r/base/dim.html)`(``from_file``)`

    ## [1]   3   2 248

\
[`dim`](https://rdrr.io/r/base/dim.html)`(`[`zarr_read`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read.md)`(``p``, ``"wave_height"``)``)`

    ## [1] 248   2   3

\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`isTRUE`](https://rdrr.io/r/base/Logic.html)`(`[`all.equal`](https://rdrr.io/r/base/all.equal.html)`(`[`aperm`](https://rdrr.io/r/base/aperm.html)`(``from_file``)``, `[`zarr_read`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read.md)`(``p``, ``"wave_height"``)``)``)``)`\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``copy``, ``p``)``, recursive ``=`` ``TRUE``)`

The ncdf4 interface lists longitude first and time last. rzarr follows
file order. Reversing the axes with
[`aperm()`](https://rdrr.io/r/base/aperm.html) allows a value-by-value
comparison. Assigning new dimensions with `dim()<-` would change which
measurement corresponds to each location.

## Preserve packing or prepare a daily temperature analysis

The longer series contains 11,323 daily temperatures from 1991 through
2021. AfrOCE calculated the area-weighted mean over 16.95 to 17 degrees
east and 33.05 to 33 degrees south. Every date has a value. The file
stores hundredths of a degree Celsius as short integers.

\
`p`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"sst-series"``)``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``, format ``=`` ``2``)`\
`key`` ``<-`` ``"sea_surface_temperature"`\
[`zarr_read`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read.md)`(``p``, ``key``, count ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``3``, ``1``, ``1``)``)`

    ## , , 1
    ## 
    ##      [,1]
    ## [1,] 1851
    ## [2,] 1842
    ## [3,] 1839

\
[`head`](https://rdrr.io/r/utils/head.html)`(`[`zarr_read_temperature`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_temperature.md)`(``p``)``$``temp``[``, ``1``, ``1``]``)`

    ## [1] 18.51 18.42 18.39 18.20 18.01 18.39

\
`archive`` ``<-`` `[`zarr_to_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_to_netcdf.md)`(``p``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``fileext ``=`` ``".nc"``)``, variables ``=`` ``NULL``)`\
`analysis`` ``<-`` `[`zarr_to_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_to_netcdf.md)`(``p``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``fileext ``=`` ``".nc"``)``, variable ``=`` ``key``,`\
`                           date_range ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"2020-02-28"``, ``"2020-03-01"``)``)`\
`for`` ``(``file`` ``in`` `[`c`](https://rdrr.io/r/base/c.html)`(``archive``, ``analysis``)``)`` ``{`\
`  ``nc`` ``<-`` ``ncdf4``::`[`nc_open`](https://rdrr.io/pkg/ncdf4/man/nc_open.html)`(``file``)`\
`  `[`print`](https://rdrr.io/r/base/print.html)`(``nc``$``var``$``sea_surface_temperature``$``prec``)`\
`  `[`print`](https://rdrr.io/r/base/print.html)`(``nc``$``dim``$``time``$``len``)`\
`  ``ncdf4``::`[`nc_close`](https://rdrr.io/pkg/ncdf4/man/nc_close.html)`(``nc``)`\
`}`

    ## [1] "short"
    ## [1] 11323
    ## [1] "double"
    ## [1] 3

\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``p``, ``archive``, ``analysis``)``, recursive ``=`` ``TRUE``)`

The first export retains all days and the original packing. The second
contains three days of double-precision Celsius temperatures. For
compatibility, omitting both arguments uses the daily interface when the
group contains `sea_surface_temperature`. Use `variables = NULL` to
preserve all numeric variables in the group.

## Plan a larger transfer

Use flat NetCDF files with numeric fields. Include auxiliary coordinates
and bounds explicitly. Export each Zarr group separately with `group`.
The converter preserves current extents. Compression, unlimited
dimensions and binary layout can change. The default limit is one
million elements per block. Smaller blocks reduce transfer memory,
although a codec may decompress a whole source chunk. Allow space for
the new output.

## Data sources and processing

- **Waves and swell.** E.U. Copernicus Marine Service Information;
  [Global Ocean Waves Reanalysis](https://doi.org/10.48670/moi-00022),
  product GLOBAL_MULTIYEAR_WAV_001_032. The three-hourly WAVERYS values
  on the 0.2 degree grid describe significant wave height (VHM0),
  primary swell height (VHM0_SW1) and wind sea height (VHM0_WW). Each
  series uses metres. The subset retains each original sampling time.
- **Wind.** The [ERA5 reanalysis](https://doi.org/10.24381/cds.adbb2d47)
  from the Copernicus Climate Change Service provides hourly wind
  components at 10 m on a 0.25 degree grid. AfrOCE averages the scalar
  speeds within each UTC day. Contains modified Copernicus Climate
  Change Service information 2026, distributed under [CC BY
  4.0](https://creativecommons.org/licenses/by/4.0/). Neither the
  European Commission nor ECMWF is responsible for any use of the
  Copernicus information or data in this package.
- **Temperature.** UK Met Office (2023), [GHRSST Level 4 OSTIA Global
  Reprocessed Foundation Sea Surface Temperature Analysis, version
  2.0](https://doi.org/10.5067/GHOST-4RM02), PO.DAAC. The short series
  uses six cells from the 0.05 degree grid. The longer series represents
  a single grid footprint. AfrOCE reports both selections in degrees
  Celsius. The file `climatology.nc` contains the monthly means of all
  daily values from January 1991 to December 2020 on a 64 by 64 grid.
  The script `data-raw/climatology.R` uses the input file prepared for
  the timing comparison. It restores the nominal cell centres to three
  decimal places before calculating cell areas in the regridding guide.

## Read only the required dates from a collection

For a quick comparison, the observations can remain in NetCDF files. The
following calculation uses the first and last months of the GODAS record
at a depth of 5 m. Only the selected measurements need to pass from disk
into memory.

\
`water`` ``<-`` `[`zarr_open_many`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open_many.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``"profiles"``)``)`\
`surface`` ``<-`` `[`zarr_isel`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``water``$``temperature``, depth ``=`` ``1``, time ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``1``, ``12``)``)`\
[`as.data.frame`](https://rdrr.io/r/base/as.data.frame.html)`(`[`zarr_weighted`](https://ajsmit.github.io/rzarr-pages/reference/zarr_weighted.md)`(``surface``, na.rm ``=`` ``TRUE``)``)`

    ##         time depth temperature_mean
    ## 1 2020-01-01     5         293.0801
    ## 2 2020-12-01     5         291.8796

With separate annual files in a directory called `ocean`, use
`zarr_open_many("ocean/*.nc", variables = "temperature")`. The dates
determine the order. Overlapping dates require a choice of which record
to retain. Check the original files before removing an overlap. To keep
the combined record, use `zarr_compute(water, "ocean.zarr")` with a new
directory name.
