#!/bin/sh
set -eu

MASTER="${SEAWEEDFS_MASTER:-seaweedfs:9333}"
BUCKET="${S3_BUCKET:-welle}"
OWNER="${S3_OWNER:-welle}"

if printf 's3.bucket.list\nexit\n' | weed shell -master="$MASTER" | grep -q "[[:space:]]${BUCKET}[[:space:]]"; then
  echo "Bucket ${BUCKET} already exists."
else
  echo "Creating private bucket ${BUCKET}..."
  printf 's3.bucket.create -name %s -owner %s\ns3.anonymous.set -bucket %s -access none\nexit\n' \
    "$BUCKET" "$OWNER" "$BUCKET" | weed shell -master="$MASTER"
fi

echo "Bucket ${BUCKET} stays private. Public profile-image access is configured separately."
