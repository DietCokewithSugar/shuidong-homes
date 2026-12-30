#!/bin/bash
set -eu
node --test tests/*39.test.cjs tests/{cloud-save,consent,display,interiors,models,release,scene-terrace,walk}.test.cjs
