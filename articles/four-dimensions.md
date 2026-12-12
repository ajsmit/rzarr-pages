# How much memory does a four-dimensional ocean record need?

Imagine comparing temperature at 5 m and 4,478 m. Many sites on the
continental shelf have a surface temperature but no water at the deeper
level. How much of the grid contributes to each comparison?

The [monthly reanalysis for
2020](https://downloads.psl.noaa.gov/Datasets/godas/pottmp.2020.nc)
comes from the National Centers for Environmental Prediction Global
Ocean Data Assimilation System (GODAS), distributed by the NOAA Physical
Sciences Laboratory. The file contains potential temperatures at 40
depths on a grid of 418 latitudes and 360 longitudes. The grid extends
from 74.5° S to ca. 64.5° N and covers all longitudes.

![The count falls from 105,128 cells near the surface to 44,856 at the
deepest level.](four-dimensions_files/figure-html/depth-1.png)

Grid cells with a potential temperature estimate at each depth in
January 2020. Depth increases downwards.

In January, 105,128 cells had a temperature estimate at 5 m. At 4,478 m
the count fell to 44,856. A difference between averages at the two
depths could therefore reflect the change in geographical coverage. To
compare temperatures at the same locations, restrict both averages to
cells with estimates at both depths. For a regional mean, weight each
cell by its area because grid cells differ in size.

## Count cells at each depth in the full NetCDF file

A single R array of doubles would need 578 MB for the 72,230,400 values.
We only need 480 counts, one for each month and depth. In R we can open
the file, select the variable and count valid cells across latitude and
longitude. The file uses the name `level` for depth.

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`ocean`` ``<-`` `[`zarr_open_many`](https://ajsmit.github.io/rzarr-pages/reference/zarr_open_many.md)`(``"pottmp.2020.nc"``, variables ``=`` ``"pottmp"``)`\
`counts`` ``<-`` `[`zarr_reduce`](https://ajsmit.github.io/rzarr-pages/reference/zarr_reduce.md)`(`\
`  ``ocean``$``pottmp``,`\
`  along ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``"lat"``, ``"lon"``)``,`\
`  statistic ``=`` ``"count"``,`\
`  block_cells ``=`` ``752400L`\
`)`

A block is the part of the array processed in one step. Here each block
covers one month and five depth levels. In Python we can use xarray with
Dask to calculate the same counts in blocks of the same size.

``` python
import dask
import xarray as xr

with dask.config.set(scheduler="synchronous"):
    ocean = xr.open_dataset("pottmp.2020.nc", chunks={"time": 1, "level": 5})
    counts = ocean.pottmp.notnull().sum(("lat", "lon")).compute()
```

| Method           | Elapsed time (s) | Peak memory (MB) |
|:-----------------|-----------------:|-----------------:|
| rzarr            |            0.569 |            196.5 |
| xarray with Dask |            0.866 |            210.9 |

All 480 counts agreed in every run. Before launching R we set
`R_MAX_VSIZE=256M` to limit the memory R could allocate for vectors.
This limit applies to the R vector heap. The peak memory measurement
covers the whole process, including memory allocated by external
libraries.

## What fraction of months have estimates at each location and depth?

The second analysis uses a smaller region from the same record, spanning
ca. 44.5° S to 4.8° S and 0.5° E to 119.5° E. We stored all 12 months
and 40 depths in Zarr. Each chunk, the group of values stored together,
covers three months, ten depths and 60 by 60 horizontal cells.

\
`water`` ``<-`` `[`zarr_lazy`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)`(``"ocean.zarr"``, ``"temperature"``)`\
`coverage`` ``<-`` `[`zarr_coverage`](https://ajsmit.github.io/rzarr-pages/reference/zarr_where.md)`(``water``)`

The result gives the fraction of months with an estimate at each depth
and location. In base R we can calculate the same fraction after
bringing the region into memory with
`colMeans(!is.na(zarr_collect(water)$data), dims = 1)`. In xarray the
equivalent expression is `water.notnull().mean("time").compute()`. All
576,000 fractions agreed across the three methods for every release.

| rzarr version | rzarr in blocks | Collect in R | xarray with Dask |
|:--------------|:----------------|:-------------|:-----------------|
| 2.2.0         | 43 / 125.7      | 94 / 228.4   | 195 / 140.6      |
| 2.3.0         | 43 / 125.6      | 96 / 228.5   | 197 / 140.5      |
| 2.4.0         | 42 / 125.7      | 90 / 228.5   | 187 / 140.5      |
| 2.5.0         | 42 / 125.9      | 94 / 228.5   | 196 / 140.5      |
| 2.6.0         | 41 / 125.9      | 90 / 228.6   | 191 / 140.6      |
| 2.7.0         | 42 / 125.9      | 98 / 228.5   | 200 / 140.5      |
| 2.8.0         | 41 / 125.9      | 92 / 228.6   | 193 / 140.5      |
| 2.9.0         | 41 / 125.9      | 96 / 228.6   | 194 / 140.5      |
| 3.0.0         | 35 / 125.8      | 100 / 228.5  | 220 / 140.9      |

Median elapsed time (ms) / peak memory (MB) for the same Zarr
calculation. {.table}

Processing blocks took less time and used less memory than collecting
the full region in R. Times varied between runs, including runs with
unchanged Python code. Small differences between consecutive releases
are difficult to distinguish from that variation. The two tables concern
different scientific questions and regions, so their timings cannot
establish a speed difference between file formats.

## Reproduce the measurements

[Download the scripts and
measurements](https://ajsmit.github.io/rzarr-pages/data/ocean-benchmarks.zip)
and the [source NetCDF
file](https://downloads.psl.noaa.gov/Datasets/godas/pottmp.2020.nc).
Extract the scripts in a new directory beside the NetCDF file. The
preparation script also creates the small NetCDF file used in [the water
column
tutorial](https://ajsmit.github.io/rzarr-pages/articles/water-column.md).

``` bash
mkdir -p inst/extdata
python godas.py pottmp.2020.nc ocean.zarr
lib=$(Rscript -e 'cat(dirname(find.package("rzarr")))')
python compare.py ocean.zarr "$lib" 3.0.0 > local-coverage.csv
python run-global.py pottmp.2020.nc "$lib" > local-global.csv
```

We used an Apple M5 Max running macOS 27.3, R 4.6.2, xarray 2026.12.0,
Dask 2026.11.0 and Zarr-Python 3.4.2. The Python comparisons require
NumPy and a NetCDF backend. The scripts use the macOS command
`/usr/bin/time -l` to measure peak resident memory in bytes. One MB is
one million bytes.

Each table reports separate medians for time and memory from three fresh
processes per method. We used one worker per calculation and varied the
order of the methods. Timing began after package loading and included
opening the data and calculating the result. Memory measurements
included package loading. We left the operating system file cache in
place. File layout, disk speed and the amount of data already in memory
can change the relative performance on another computer.
