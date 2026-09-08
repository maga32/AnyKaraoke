#!/bin/sh

# Source this file from a shell. Keep the large Chromium checkout outside the
# AnyKaraoke repository and allow callers to override both locations.
ANYKARAOKE_CHROMIUM_ROOT="${ANYKARAOKE_CHROMIUM_ROOT:-$HOME/chromium-anykaraoke}"
ANYKARAOKE_DEPOT_TOOLS="${ANYKARAOKE_DEPOT_TOOLS:-$HOME/depot_tools}"

export ANYKARAOKE_CHROMIUM_ROOT ANYKARAOKE_DEPOT_TOOLS
export PATH="$PATH:$ANYKARAOKE_DEPOT_TOOLS"
