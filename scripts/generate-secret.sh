#!/usr/bin/env bash
# Generate a random 64-character hex string for use as SESSION_SECRET.
# Usage: bash scripts/generate-secret.sh
set -euo pipefail

SECRET=$(openssl rand -hex 32)
echo "$SECRET"
