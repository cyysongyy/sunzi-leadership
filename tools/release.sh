#!/bin/sh
# 發布前換版本號：tools/release.sh 2026123101
set -e
cd "$(dirname "$0")/.."
echo "$1" | grep -qE '^[0-9]{10}$' || { echo "用法：tools/release.sh 十位數字"; exit 1; }
sed -i "s/?v=[0-9]\{10\}/?v=$1/g" index.html style.css
sed -i "s/const V='[0-9]*'/const V='$1'/" sw.js
