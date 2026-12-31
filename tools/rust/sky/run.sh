#!/bin/zsh
# run.sh <where: the 25 numbers of place.json `where`, with commas>: the live sky's numbers beside Rust's (after pair.mjs has made its page)
set -e; mkdir -p .work/t; node tools/rust/sky/js.mjs .work/t/sky.txt; rustc --edition 2021 -O -A warnings -o .work/t/sky tools/rust/sky/main.rs; .work/t/sky .work/t/sky.txt "$1"
