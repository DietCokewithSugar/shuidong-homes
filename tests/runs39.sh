#!/bin/bash
set -eu
dir=${1:-work/verified}
size=${2:-8}
mkdir -p "$dir"
pids=()
for style in normal smart stack luxury idle rush album casual;do
 (node tests/bot39.cjs "$dir" "$size" 100 "$style" && node tests/compare39.cjs "$dir" "$size" "$style" 1) >"$dir/$style.log" 2>&1 &
 pids+=("$!")
done
for pid in "${pids[@]}"; do wait "$pid"; done
tail -n 1 "$dir"/*.log
