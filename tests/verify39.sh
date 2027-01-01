#!/bin/bash
set -eu
node --test tests/*39.test.cjs tests/*40.test.cjs tests/*41.test.cjs tests/*43.test.cjs tests/*45.test.cjs tests/{cloud-save,consent,display,interiors,models,release,scene-terrace,walk}.test.cjs
