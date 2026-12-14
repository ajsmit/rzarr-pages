# Reproduce two temperature maps from OSTIA

How many days did sea surface temperature exceed 20 °C at each location
near the Angola–Benguela front in November 2019? Zero can mean that
every day was at or below the threshold. Without a count of valid
temperatures, an unsampled location could give the same answer.

The package includes 30 daily maps from the UK Met Office Operational
Sea Surface Temperature and Sea Ice Analysis (OSTIA). The grid extends
from 19° to 15° S and 10° to 14° E, at intervals of 0.05°. The example
runs offline in R. Only the optional download uses Python and a NASA
Earthdata account.

## Select a week at a coastal site

Suppose a survey took place near 17.08° S, 11.38° E in the first week of
November. Which grid cell is closest to the survey site, and how many
days there exceeded 20 °C?

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`store`` ``<-`` `[`zarr_example`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example.md)`(``example ``=`` ``"ostia"``)`\
`sst`` ``<-`` `[`zarr_lazy`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``store``, ``"sea_surface_temperature"``)`\
[`zarr_overview`](https://ajsmit.github.io/rzarr-pages/reference/zarr_overview.md)`(``sst``)`

    ##                  variable          units axis length             first
    ## 1 sea_surface_temperature degree_Celsius time     30        2019-11-01
    ## 2 sea_surface_temperature degree_Celsius  lat     80 -18.9750003814697
    ## 3 sea_surface_temperature degree_Celsius  lon     80  10.0249996185303
    ##                last
    ## 1        2019-11-30
    ## 2 -15.0249996185303
    ## 3  13.9750003814697

The overview gives the names to use for each axis. Southern latitudes
are negative. Select the dates first so the same week remains available
for both the site and the maps.

\
`week`` ``<-`` `[`zarr_sel`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``sst``, time ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"2019-11-01"``, ``"2019-11-07"``)``)`\
`site`` ``<-`` `[`zarr_sel`](https://ajsmit.github.io/rzarr-pages/reference/zarr_dataset.md)`(``week``, lat ``=`` ``-``17.08``, lon ``=`` ``11.38``, method ``=`` ``"nearest"``)`\
`observations`` ``<-`` `[`zarr_as_data_frame`](https://ajsmit.github.io/rzarr-pages/reference/zarr_as_array.md)`(`[`zarr_collect`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``site``)``)`\
`observations`

    ##         time     lat    lon sea_surface_temperature
    ## 1 2019-11-01 -17.075 11.375                18.84000
    ## 2 2019-11-02 -17.075 11.375                21.01001
    ## 3 2019-11-03 -17.075 11.375                23.04999
    ## 4 2019-11-04 -17.075 11.375                24.70999
    ## 5 2019-11-05 -17.075 11.375                25.16000
    ## 6 2019-11-06 -17.075 11.375                23.82001
    ## 7 2019-11-07 -17.075 11.375                24.34000

\
[`sum`](https://rdrr.io/r/base/sum.html)`(``observations``$``sea_surface_temperature`` ``>`` ``20``, na.rm ``=`` ``TRUE``)`

    ## [1] 6

Check the seven dates and the returned coordinates. The nearest grid
centre is at 17.075° S, 11.375° E. Six of the seven estimates exceeded
20 °C. If you pass two dates and the site in a single call with
`method = "nearest"`, R selects only the two dates you named.

## Estimate memory before calculating the maps

Use `week` for the maps. The selection called `site` contains only one
grid cell. The comparison `week > 20` keeps missing temperatures as
missing values. For each cell, `count` gives the number of valid
comparisons and `sum` counts how often the comparison was true.

\
`stats`` ``<-`` `[`c`](https://rdrr.io/r/base/c.html)`(``"count"``, ``"sum"``)`\
`plan`` ``<-`` `[`zarr_explain`](https://ajsmit.github.io/rzarr-pages/reference/zarr_overview.md)`(``week`` ``>`` ``20``, along ``=`` ``"time"``, statistic ``=`` ``stats``, workers ``=`` ``4``)`\
`plan`

    ## Selected dimensions: time 7, lat 80, lon 80
    ## Results: count, sum (lat 80, lon 80)
    ## Blocks: 4   Maximum threads: 4
    ## Estimated working memory: 1.11 MiB
    ## Numeric output: 100 KiB
    ## Full selection as an R array: 350 KiB
    ## R session and library memory are additional.
    ## For byte counts, save the result as plan and use print(plan, details = TRUE).

The estimated working memory includes the results and temporary buffers.
One mebibyte (MiB) is 1,024 kibibytes (KiB). The size of the full
selection is the space that an R array of all seven maps would occupy.
These quantities describe different ways of working with the data. Keep
additional memory available for R and its libraries. For the exact
estimate in bytes, use `plan$working_bytes`.

## Count both quantities together

\
`weekly`` ``<-`` `[`zarr_reduce`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)`(``week`` ``>`` ``20``, along ``=`` ``"time"``, statistic ``=`` ``stats``,`\
`                      na.rm ``=`` ``TRUE``, workers ``=`` ``4``)`\
`valid_week`` ``<-`` ``weekly``$``count``$``data`\
`warm_week`` ``<-`` ``weekly``$``sum``$``data`\
`warm_week``[``valid_week`` ``==`` ``0``]`` ``<-`` ``NA_real_`\
[`c`](https://rdrr.io/r/base/c.html)`(``unsampled ``=`` `[`sum`](https://rdrr.io/r/base/sum.html)`(`[`is.na`](https://rdrr.io/r/base/NA.html)`(``warm_week``)``)``,`\
`  never_above ``=`` `[`sum`](https://rdrr.io/r/base/sum.html)`(``warm_week`` ``==`` ``0``, na.rm ``=`` ``TRUE``)``)`

    ##   unsampled never_above 
    ##        3294         412

A sum over no valid days returns zero. Use the coverage map to mark
those cells as missing before counting locations that stayed at or below
20 °C. To repeat the calculation for a different survey, change the two
dates in `week` and keep the full grid for the maps.

## Extend the comparison to November

The original field `sst` still contains all 30 days.

A temperature of 20 °C counts as a valid estimate. Only a temperature
above 20 °C contributes to the second map. Each day is counted
separately, so the calculation gives no information about consecutive
days or marine heatwave duration.

\
`days`` ``<-`` `[`zarr_reduce`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)`(``sst`` ``>`` ``20``, along ``=`` ``"time"``, statistic ``=`` ``stats``,`\
`                    na.rm ``=`` ``TRUE``, workers ``=`` ``4``)`\
`valid`` ``<-`` ``days``$``count``$``data`\
`warm`` ``<-`` ``days``$``sum``$``data`\
`warm``[``valid`` ``==`` ``0``]`` ``<-`` ``NA_real_`\
[`c`](https://rdrr.io/r/base/c.html)`(``unsampled ``=`` `[`sum`](https://rdrr.io/r/base/sum.html)`(`[`is.na`](https://rdrr.io/r/base/NA.html)`(``warm``)``)``, never_above ``=`` `[`sum`](https://rdrr.io/r/base/sum.html)`(``warm`` ``==`` ``0``, na.rm ``=`` ``TRUE``)``,`\
`  valid_cell_days ``=`` `[`sum`](https://rdrr.io/r/base/sum.html)`(``valid``)``, warm_cell_days ``=`` `[`sum`](https://rdrr.io/r/base/sum.html)`(``warm``, na.rm ``=`` ``TRUE``)``)`

    ##       unsampled     never_above valid_cell_days  warm_cell_days 
    ##            3294             132           93180           71910

\
`xy`` ``<-`` ``days``$``count``$``coords`\
`colours`` ``<-`` `[`hcl.colors`](https://rdrr.io/r/grDevices/palettes.html)`(``31``, ``"Viridis"``)`\
`draw`` ``<-`` ``function``(``z``, ``title``)`` ``{`\
`  ``# Restore the nominal 0.05 degree spacing for raster display only.`\
`  `[`image`](https://rdrr.io/r/graphics/image.html)`(`[`round`](https://rdrr.io/r/base/Round.html)`(``xy``$``lon``, ``3``)``, `[`round`](https://rdrr.io/r/base/Round.html)`(``xy``$``lat``, ``3``)``, `[`t`](https://rdrr.io/r/base/t.html)`(``z``)``, zlim ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``0``, ``30``)``, col ``=`` ``colours``,`\
`        xlab ``=`` ``"Longitude (°E)"``, ylab ``=`` ``"Latitude (°N)"``, main ``=`` ``title``,`\
`        asp ``=`` ``1``, useRaster ``=`` ``TRUE``, xaxs ``=`` ``"i"``, yaxs ``=`` ``"i"``)`\
`}`\
`old`` ``<-`` `[`par`](https://rdrr.io/r/graphics/par.html)`(``mar ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``3.3``, ``3.3``, ``2``, ``0.5``)``, mgp ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``1.9``, ``0.65``, ``0``)``)`\
[`layout`](https://rdrr.io/r/graphics/layout.html)`(`[`rbind`](https://rdrr.io/r/base/cbind.html)`(`[`c`](https://rdrr.io/r/base/c.html)`(``1``, ``2``)``, `[`c`](https://rdrr.io/r/base/c.html)`(``3``, ``3``)``)``, heights ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``6``, ``1``)``)`\
`draw``(``valid``, ``"Days with estimates"``)`\
`draw``(``warm``, ``"Days above 20 °C"``)`\
[`par`](https://rdrr.io/r/graphics/par.html)`(``mar ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``2``, ``7``, ``0.2``, ``7``)``)`\
[`image`](https://rdrr.io/r/graphics/image.html)`(``0``:``30``, ``1``, `[`matrix`](https://rdrr.io/r/base/matrix.html)`(``0``:``30``)``, col ``=`` ``colours``, axes ``=`` ``FALSE``, xlab ``=`` ``""``, ylab ``=`` ``""``)`\
[`axis`](https://rdrr.io/r/graphics/axis.html)`(``1``, at ``=`` `[`seq`](https://rdrr.io/r/base/seq.html)`(``0``, ``30``, ``5``)``, labels ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"0"``, ``"5"``, ``"10"``, ``"15"``, ``"20"``, ``"25"``, ``"30 days"``)``)`

![Two maps of the Angola-Benguela front with sampling coverage and days
above twenty degrees Celsius.](ostia_files/figure-html/coast-1.png)

\
[`layout`](https://rdrr.io/r/graphics/layout.html)`(``1``)`\
[`par`](https://rdrr.io/r/graphics/par.html)`(``old``)`

Both maps use purple for zero days and yellow for 30 days. The white
area on the right marks the 3,294 cells without estimates. In 132 cells
with complete records, the temperature never exceeded 20 °C. The
transpose in [`image()`](https://rdrr.io/r/graphics/image.html) puts
longitude on the horizontal axis.

## Check every cell against an independent calculation

NumPy counted the daily values before the maps were written to Zarr. The
reference file contains latitude and longitude followed by both count
maps in R column order. Each number occupies eight bytes in
little-endian order. A value of −1 marks unsampled cells in the second
map in the comparison file. The R analysis retains missing values.

\
`recipe`` ``<-`` `[`system.file`](https://rdrr.io/r/base/system.file.html)`(``"reproduce"``, package ``=`` ``"rzarr"``, mustWork ``=`` ``TRUE``)`\
[`source`](https://rdrr.io/r/base/source.html)`(`[`file.path`](https://rdrr.io/r/base/file.path.html)`(``recipe``, ``"counts.R"``)``, local ``=`` ``TRUE``)`\
`checked`` ``<-`` ``check_counts``(`[`character`](https://rdrr.io/r/base/character.html)`(``)``)`

    ## Reduction threads used: 4. Extra storage for running statistics: 0 bytes.

    ## R version 4.6.2 (2026-10-29) on aarch64-apple-darwin23 
    ## rzarr 3.1.2 GDAL 3.12.3 
    ## Checked both coordinate vectors and both maps against NumPy.
    ## Dates 2019-11-01 2019-11-30 observations 93180 warm cell-days 71910 unsampled cells 3294 
    ## Elapsed seconds for selection and counts 0.017

\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`identical`](https://rdrr.io/r/base/identical.html)`(``valid``, ``checked``$``valid``)``, `[`identical`](https://rdrr.io/r/base/identical.html)`(``warm``, ``checked``$``warm``)``)`\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(``store``, recursive ``=`` ``TRUE``)`

The installed recipe includes the daily granule identifiers and SHA-256
checksums in `daily.csv`. Each daily digest covers the decoded Celsius
map as little-endian 32-bit numbers in latitude then longitude order,
with longitude varying fastest. The file `SHA256SUMS` covers the
packaged archive, scripts, daily list and independent result.
Compression and metadata may change between software versions even when
all values match.

## Obtain the data from NASA

Generated using E.U. Copernicus Marine Service Information
[10.48670/moi-00168](https://doi.org/10.48670/moi-00168). The [UK Met
Office OSTIA REP v2.0 record](https://doi.org/10.5067/GHOST-4RM02) is
distributed by NASA PO.DAAC. The [Copernicus Marine
licence](https://marine.copernicus.eu/user-corner/service-commitments-and-licence)
applies to the source data. The subset contains `analysed_sst` from
collection `C2586786218-POCLOUD`. The download script applies the scale,
offset and missing codes from each NetCDF file before subtracting 273.15
from the single-precision temperatures in kelvin.

For a fresh download, follow the [NASA instructions for
curl](https://urs.earthdata.nasa.gov/documentation/for_users/data_access/curl_and_wget)
to authorise PO.DAAC and configure Earthdata Login. Run the following
commands in a terminal with a new working directory. Use Python 3.13 in
a separate environment. The optional cache retains daily NetCDF files so
a later run with a new output directory can reuse completed downloads.

``` sh
pkg=$(Rscript --vanilla -e 'cat(system.file(package = "rzarr", mustWork = TRUE))')
(cd "$pkg" && shasum -a 256 -c reproduce/SHA256SUMS)
python3 -m pip install numpy==2.5.2 netCDF4==1.7.4 zarr==3.3.0 numcodecs==0.16.5
python3 "$pkg/reproduce/ostia.py" sector --cache daily
Rscript --vanilla "$pkg/reproduce/counts.R" sector sector.bin
cmp sector/daily.csv "$pkg/reproduce/daily.csv"
cmp sector.bin "$pkg/reproduce/reference.bin"
```

The two `cmp` commands finish silently if the daily checksums and the
coordinates and counts match. If the source changes, compare the dated
rows in the two CSV files before interpreting any difference in counts.

## Extend the calculation to the African grid

Test the first two days of 1982 before requesting the full record. The
African selection uses the same grid as the AfrOCE calculation, with
2,020 latitude centres from 49.975° S to 50.975° N and 1,720 longitude
centres from 25.975° W to 59.975° E. NASA supplies one regional subset
per day.

``` sh
python3 "$pkg/reproduce/ostia.py" pilot --africa --days 2 --cache daily
Rscript --vanilla "$pkg/reproduce/counts.R" pilot pilot.bin
shasum -a 256 pilot.bin
```

The two-day result has SHA-256 digest
`f75303cb18c40c0ff78c99f48be234e288a1c6a73420bea300e87bd8172e17df`.

The optional full request spans 1 January 1982 to 31 December 2023. The
15,340 daily maps occupy 198.55 GiB before compression. Allow additional
disk space for the daily cache. The script writes batches of up to 31
maps to Zarr, with chunks of up to 200 × 200 cells.

``` sh
python3 "$pkg/reproduce/ostia.py" africa --africa --cache daily
Rscript --vanilla "$pkg/reproduce/counts.R" africa africa.bin
shasum -a 256 africa.bin
```

The original AfrOCE reference has SHA-256 digest
`ba22ed7b6cdb8ed7ee7c594bdb520aa321d8fb1a03de48cdeaeb9016363ae06f`. The
direct NASA checks covered all 30 days in the example and the two-day
African selection. The full reference used the archived reprocessed
record. Provider revisions can change the full result.
