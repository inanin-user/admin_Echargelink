#!/bin/bash

set -e

PROJECT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
CURRENT_ENV="$PROJECT_DIR/.env.local"
SOURCE_ENV="$(dirname "$0")/.env.local"

if [ ! -f "$CURRENT_ENV" ]; then
    echo "ERROR: $CURRENT_ENV not found."
    exit 1
fi

if [ ! -f "$SOURCE_ENV" ]; then
    echo "ERROR: $SOURCE_ENV not found."
    exit 1
fi

OFFICE_URI=$(grep '^MONGODB_URI=' "$SOURCE_ENV")

if [ -z "$OFFICE_URI" ]; then
    echo "ERROR: MONGODB_URI not found in $SOURCE_ENV"
    exit 1
fi

cp "$CURRENT_ENV" "$CURRENT_ENV.backup"

sed -i "s|^MONGODB_URI=.*|$OFFICE_URI|" "$CURRENT_ENV"

echo "MongoDB connection switched to OFFICE."
echo ""
echo "Changed:"
diff -u "$CURRENT_ENV.backup" "$CURRENT_ENV" || true