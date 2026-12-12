# Contributing to rzarr

The maintainer reviews changes to the R interface, the compiled GDAL
bindings and the documentation. Please discuss a proposed interface
change in a repository issue before submitting a large patch. For
installation problems include your operating system, R version, GDAL
version and the output of
[`zarr_backend()`](https://ajsmit.github.io/rzarr-pages/reference/zarr_backend.md)
when available. A small simulated example helps reproduce a problem
without disclosing unpublished observations.

Use a separate branch and include a focused test for a change in
behaviour. Keep code in R and C++ and use Python for independent
comparisons. Edit the roxygen comments and regenerate the help files.
Use a writable temporary directory for all examples. Check that the
stored units, axis order and missing-value rules are explicit in
examples of scientific data.

\
`Rcpp``::`[`compileAttributes`](https://rdrr.io/pkg/Rcpp/man/compileAttributes.html)`(``)`\
`roxygen2``::`[`roxygenise`](https://roxygen2.r-lib.org/reference/roxygenize.html)`(``)`\
`testthat``::`[`test_local`](https://testthat.r-lib.org/reference/test_package.html)`(``)`

Run `R CMD build .` and `R CMD check --as-cran` on the resulting source
archive. Include the check results and any limitations in the pull
request. The maintainer decides on changes to the public interface and
records changes in NEWS.md. For support with a private dataset, contact
the maintainer before sharing files.
