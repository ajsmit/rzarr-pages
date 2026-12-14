# Share labelled data with xarray

Zarr specifies how to store arrays. Zarr-Python implements those storage
operations in Python. With xarray, a scientist can work with named
dimensions, labelled coordinates and measurements in physical units. In
R, rzarr provides both the storage operations and a set of functions for
labelled data. A call to
[`zarr_read_variable()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)
loads the selected values into memory. For a large archive, narrow the
selection before creating R arrays or data frames.

## Match operations across languages

Here `p` is a local Zarr directory, `x` is an rzarr variable and `ds` is
an xarray Dataset. The calls in each row have a similar purpose. Their
return values and default decoding rules differ.

| Task | R with rzarr | Python with xarray |
|:---|:---|:---|
| Convert a file | `zarr_from_netcdf(file, p, format = 3)` | `xr.open_dataset(file).to_zarr(p, mode="w-", zarr_format=3)` |
| Inspect variables | `zarr_variables(p, group = "")` | `ds = xr.open_zarr(p, group=None, chunks=None)`, then `ds.data_vars` |
| Check axes | `zarr_dimensions(p)` and `zarr_coords(p, "wave_height")` | `ds.sizes` and `ds.wave_height.coords` |
| Open delayed fields | `sea <- zarr_dataset(p, c("wave_height", "swell_height"))` | `sea = ds[["wave_height", "swell_height"]]` |
| Match nearest centres | `zarr_sel(sea, lat = -32.1, method = "nearest")` | `sea.sel(lat=[-32.1], method="nearest")` |
| Select the first day | `zarr_isel(sea, time = 1:8)` | `sea.isel(time=slice(0, 8))` |
| Align shared coordinates | `zarr_align(x, y, join = "inner")` | `xr.align(x, y, join="inner")` |
| Change axis order | `zarr_transpose(x, c("lat", "lon", "time"))` | `field.transpose("lat", "lon", "time")` |
| Select by label | `x <- zarr_read_variable(p, "wave_height", subset = list(lon = c(15, 16)))` | `ds.wave_height.sel(lon=slice(15, 16))` |
| Select positions with stored values | `zarr_select(p, "wave_height", index = list(lon = 1:2))` | `xr.open_zarr(p, decode_cf=False).wave_height.isel(lon=slice(0, 2))` |
| Retain stored codes and axis values | `zarr_read_variable(p, "wave_height", decode = FALSE)` | `xr.open_zarr(p, decode_cf=False).wave_height` |
| Load several variables | `zarr_read_dataset(p, c("wave_height", "swell_height"))` | `ds[["wave_height", "swell_height"]].load()` |
| Compare two fields | `zarr_reduce(sea$wave_height > sea$swell_height, along = "time", statistic = "sum")` | `(sea.wave_height > sea.swell_height).sum("time").compute()` for complete records |
| Extract an array | `zarr_as_array(x)` | `ds.wave_height.to_numpy()` on the same selection |
| Form a table | `zarr_as_data_frame(x)` | `ds.wave_height.to_dataframe().reset_index()` |
| Average along time | `zarr_apply(p, "wave_height", mean, along = "time")` for complete unpacked values | `ds.wave_height.mean(dim="time")` |
| Append labelled data | `zarr_append_dataset(p, values, "time", coord)` | `new.to_zarr(p, mode="a", append_dim="time")` |
| Export a file | `zarr_to_netcdf(p, file, variables = NULL)` | `ds.to_netcdf(file)` |

In rzarr, selecting one label retains the axis. In xarray, use a list to
keep a dimension of length one. Arithmetic on two collected R fields
requires the same labels on shared axes. Choose an inner join explicitly
to restrict the calculation to shared observations. The wind and waves
tutorial illustrates the effect of matching measurement times. Delayed
arithmetic also works across fields. With a matching time axis and
geographic grid, `sea$wind_wave_height > sea$swell_height` compares the
measurements in blocks during a reduction. The larger delayed field must
contain all dimensions of the other operand.

## Open an R store in Python

Import the wave heights from `waves.nc` in R. Consolidate the metadata
after creating all arrays. For a shared session, replace
[`tempfile()`](https://rdrr.io/r/base/tempfile.html) with a new path
visible to both processes, such as `"waves.zarr"`. Use the same path in
Python.

\
[`library`](https://rdrr.io/r/base/library.html)`(`[`rzarr`](https://ajsmit.github.io/rzarr-pages/)`)`\
`p`` ``<-`` `[`zarr_from_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_from_netcdf.md)`(`[`zarr_example_netcdf`](https://ajsmit.github.io/rzarr-pages/reference/zarr_example_netcdf.md)`(``)``, `[`tempfile`](https://rdrr.io/r/base/tempfile.html)`(``)``)`\
[`zarr_consolidate`](https://ajsmit.github.io/rzarr-pages/reference/zarr_consolidate.md)`(``p``)`\
`window`` ``<-`` `[`list`](https://rdrr.io/r/base/list.html)`(``lon ``=`` `[`c`](https://rdrr.io/r/base/c.html)`(``15``, ``16``)``, lat ``=`` ``-``32``)`\
`x`` ``<-`` `[`zarr_read_variable`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_variable.md)`(``p``, ``"wave_height"``, subset ``=`` ``window``)`\
[`head`](https://rdrr.io/r/utils/head.html)`(`[`zarr_as_data_frame`](https://ajsmit.github.io/rzarr-pages/reference/zarr_as_array.md)`(``x``)``)`

    ##                  time lat lon wave_height
    ## 1 2020-02-15 00:00:00 -32  15        2.35
    ## 2 2020-02-15 03:00:00 -32  15        2.35
    ## 3 2020-02-15 06:00:00 -32  15        2.37
    ## 4 2020-02-15 09:00:00 -32  15        2.38
    ## 5 2020-02-15 12:00:00 -32  15        2.33
    ## 6 2020-02-15 15:00:00 -32  15        2.28

\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`round`](https://rdrr.io/r/base/Round.html)`(``x``$``data``[``1``, ``1``, ``2``]``, ``2``)`` ``==`` ``2.31``)`

Use xarray with Zarr-Python installed. The Python examples run
separately from the R vignette. Set `chunks=None` for this small file.
Selecting latitude with a list preserves the length-one axis.

``` python
import xarray as xr

p = "waves.zarr"
with xr.open_zarr(p, chunks=None, consolidated=True) as ds:
    x = ds.wave_height.sel(lon=slice(15, 16), lat=[-32])
    assert x.dims == ("time", "lat", "lon")
    assert x.shape == (248, 1, 2)
    assert round(float(x.values[0, 0, 1]), 2) == 2.31
    print(x.to_dataframe().reset_index().sort_values(["lon", "time"]).head())
    ds[["wave_height", "swell_height"]].to_zarr(
        "from-python.zarr", mode="w-", zarr_format=3, consolidated=False
    )
```

## Open the Python copy in R

Run the following code from the directory containing the new store. The
two arrays have the same coordinates. Sorting the data frame by
longitude and time makes the row order explicit in each language.

\
`fields`` ``<-`` `[`zarr_read_dataset`](https://ajsmit.github.io/rzarr-pages/reference/zarr_read_dataset.md)`(``"from-python.zarr"``, subset ``=`` ``window``)`\
`tab`` ``<-`` `[`zarr_as_data_frame`](https://ajsmit.github.io/rzarr-pages/reference/zarr_as_array.md)`(``fields``)`\
`tab`` ``<-`` ``tab``[`[`order`](https://rdrr.io/r/base/order.html)`(``tab``$``lon``, ``tab``$``time``)``, ``]`\
[`stopifnot`](https://rdrr.io/r/base/stopifnot.html)`(`[`round`](https://rdrr.io/r/base/Round.html)`(``tab``$``wave_height``[``tab``$``lon`` ``==`` ``16``]``[``1``]``, ``2``)`` ``==`` ``2.31``)`

## Check the scientific meaning

R positions start at one and Python positions at zero. Coordinate bounds
in rzarr are inclusive and specified from low to high even for
descending latitude. In xarray, a label slice follows the order of the
coordinate vector. For `waves.nc`, use `slice(-32, -33)` for latitude.

Format 2 stores dimension names in `_ARRAY_DIMENSIONS`. A format 2 fill
value may mask valid zeros. For a fully populated coordinate such as
depth, pass `fill_value = NA` to
[`zarr_create_array()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_create_array.md)
in format 2 so the surface at 0 m remains a valid depth.

In format 3, `fill_value` specifies the value of unwritten elements. The
attribute `_FillValue` marks missing observations. For a wind record in
which zero means calm conditions and −999 denotes a missing sample, use
`attributes = list("_FillValue" = -999)` and `fill_value = -999`. rzarr
encodes the floating-point attribute for xarray. Use
`zarr_read_variable(p, "wind", decode = FALSE)` to inspect the stored
codes and compare the default result with the decoded values in Python.

Check the calendar before matching measurements by date. In a 360-day
model year, 30 February follows 29 February. rzarr returns character
labels for model dates and xarray uses objects from the Python package
cftime. Both preserve the model date even when no Gregorian date exists.

In xarray you can align datasets by coordinate labels and use Dask for
deferred computation. rzarr supports delayed arithmetic in blocks and
requires matching coordinates when combining variables in one table. A
surface wind series and a depth profile have different axes. Keep
separate tables or join wind observations by time and position after
deciding whether the same wind value applies at every depth. The [xarray
Zarr
documentation](https://docs.xarray.dev/en/stable/generated/xarray.open_zarr.html)
describes the Python options for chunking and decoding.

\
[`unlink`](https://rdrr.io/r/base/unlink.html)`(``p``, recursive ``=`` ``TRUE``)`

## From monthly maps to a seasonal cycle

For a delayed temperature field `x`, the following calculations use
named axes. A monthly climatology pools the same month across years.
Monthly resampling keeps a time series with one value for each month.

| Question | rzarr | xarray |
|:---|:---|:---|
| How can I open a collection? | `zarr_open_many("ocean/*.nc")` | `xr.open_mfdataset("ocean/*.nc")` |
| What fraction of samples are available? | `zarr_coverage(x)` | `x.notnull().mean("time")` |
| What is the monthly time series? | `zarr_resample(x, "month")` | `x.resample(time="MS").mean()` |
| What is typical for each month? | `ref <- zarr_climatology(x)` | `ref = x.groupby("time.month").mean("time")` |
| What is the departure from that mean? | `zarr_anomaly(x, ref)` | `x.groupby("time.month") - ref` |
| What is the centred seven-sample mean? | `zarr_rolling(x, time = 7)` | `x.rolling(time=7, center=True).mean()` |
| What is the 90th percentile? | `zarr_quantile(x, probs = 0.9)` | `x.quantile([0.9], dim="time")` |
| On which date did the maximum occur? | `zarr_idxmax(x)` | `x.idxmax("time")` |
| How strongly are fields associated? | `zarr_cor(x, y)` | `xr.corr(x, y, dim="time")` |
| How do we omit observations below a threshold? | `zarr_where(x >= 10, x)` | `x.where(x >= 10)` |
| How can we combine spatial axes? | `zarr_stack(x, c("lat", "lon"))` | `x.stack(site=("lon", "lat"))` |

In the last row, latitude varies fastest in both results. R varies the
first named axis fastest and xarray varies the last. Use the labels when
comparing values. An xarray calculation on Dask arrays can itself remain
delayed after a reduction. In rzarr, a summary returns labelled values
to R. The summary must fit in memory. Save a large derived field with
[`zarr_compute()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_lazy.md)
before continuing an analysis in another session.
