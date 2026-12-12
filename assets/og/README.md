# 共有の画像のフォント

`app/[lang]/opengraph-image.tsx` が日本語の画像を描くのに使う。
ビルドのときに外のサイトから取ってくると、取れなかったときに英語の画像へ黙って切り替わるので、repo に置く。

- `noto-sans-jp-500.ttf`：Noto Sans JP（太さ 500）から、`noto-sans-jp-500.chars.txt` の文字だけを抜き出したもの
- `OFL.txt`：フォントの使用許諾（SIL Open Font License 1.1）

## 作り直す

画像の文（`lib/og.ts`）に一覧に無い文字が入ると、`tests/unit/og.test.ts` が落ちる。
その文字を `noto-sans-jp-500.chars.txt` に足してから、次で作り直す。

```sh
python3 -m venv .venv-font && .venv-font/bin/pip install fonttools
curl -sL -o NotoSansJP-500.ttf "$(curl -s 'https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@500' | grep -o 'https://[^)]*\.ttf')"
.venv-font/bin/pyftsubset NotoSansJP-500.ttf --text-file=assets/og/noto-sans-jp-500.chars.txt \
  --output-file=assets/og/noto-sans-jp-500.ttf --layout-features='*' --no-hinting
rm -rf .venv-font NotoSansJP-500.ttf
```
