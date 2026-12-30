#!/bin/sh
# 改過中文字之後，重新產生字型子集。需要 npm，以及 pip install fonttools brotli。
set -e
cd "$(dirname "$0")/.."
T=$(mktemp -d); ( cd "$T" && npm pack --silent @fontsource/noto-serif-tc@6.0.1 @fontsource/noto-sans-tc@6.0.1 @fontsource/lxgw-wenkai-tc@6.0.1 >/dev/null && for f in *.tgz; do mkdir "${f%.tgz}" && tar xzf "$f" -C "${f%.tgz}"; done )
cat data.js story.js tracks.js cases.js coach.js app.js index.html > "$T/text.txt"
# 主檔沒有全形標點和英數，從分片補進來，再合併成一個檔。
sub(){ D="$T/fontsource-$1-tc-6.0.1/package/files"; P="$D/$1-tc-chinese-traditional-$2-normal"; L=""
  for s in "$P.woff2" "$P-1.woff2" "$P-2.woff2" "$P-4.woff2" "$P-6.woff2" "$D/$1-tc-latin-$2-normal.woff2"; do
    O="$T/$(basename "$s" .woff2).ttf"; pyftsubset "$s" --text-file="$T/text.txt" --layout-features='' --output-file="$O"; L="$L $O"; done
  pyftmerge --output-file="$T/m.ttf" $L; pyftsubset "$T/m.ttf" --unicodes='*' --flavor=woff2 --output-file="$3"; }
sub noto-serif 700 serif.woff2; sub noto-sans 400 sans.woff2; sub noto-sans 700 sans-bold.woff2
# 標題和竹簡用的楷體，只需要這些字
pyftsubset "$T"/fontsource-lxgw-wenkai-tc-6.0.1/package/files/lxgw-wenkai-tc-chinese-traditional-700-normal.woff2 --text='孫子兵法領導教戰守則始計作謀攻軍形勢虛實爭九變行地火用間篇商邦學' --flavor=woff2 --output-file=kai.woff2
cat "$T"/fontsource-lxgw-wenkai-tc-6.0.1/package/LICENSE > FONT-LICENSE-KAI.txt
cp "$T"/fontsource-noto-sans-tc-6.0.1/package/LICENSE FONT-LICENSE.txt
