// 公開する画像に位置情報が残っていたら落とす（docs/rules/content.md 2章、docs/rules/test.md 2章）。
//
// 撮った端末は、ファイルの中（EXIF）に緯度と経度を書き込む。画面に写っていなくても、ファイルから読める。
// 見るのは EXIF の GPS の欄と、XMP に書かれた GPS の項目。
// **中を読めない形式は落とす。** 位置情報が無いことを確かめられないため（迷ったら載せない）
//
//   node scripts/check-images.mjs [フォルダ]   既定は repo 全体。repo に入る画像は、サイトに出なくても公開される
import { readdirSync, readFileSync } from "node:fs";
import { extname, join, relative } from "node:path";

const root = process.argv[2] ?? ".";
// repo に入らないフォルダ（.gitignore にあるもの）は見ない
const skipped = new Set([
  "node_modules",
  ".next",
  ".git",
  ".screens",
  "test-results",
  "playwright-report",
  "coverage",
  ".vercel",
]);

// EXIF を読める形式と、その中から TIFF（EXIF の本体）を取り出す方法
const readers = {
  ".jpg": jpegTiff,
  ".jpeg": jpegTiff,
  ".png": pngTiff,
  ".webp": webpTiff,
};
// EXIF を持たない形式。XMP だけを見る
const withoutExif = new Set([".svg", ".gif", ".ico"]);
// 画像だが、ここでは中を読めない形式
const unreadable = new Set([".heic", ".heif", ".avif", ".tif", ".tiff", ".dng", ".jxl"]);

const failures = [];
for (const file of walk(root)) {
  const ext = extname(file).toLowerCase();
  const name = relative(process.cwd(), file);
  if (unreadable.has(ext)) {
    failures.push(`${name}: 位置情報が無いことを確かめられない形式。JPEG・PNG・WebP に直す`);
    continue;
  }
  if (!readers[ext] && !withoutExif.has(ext)) continue;

  const buf = readFileSync(file);
  if (buf.includes("GPSLatitude") || buf.includes("GPSLongitude")) {
    failures.push(`${name}: XMP に位置情報がある`);
    continue;
  }
  if (!readers[ext]) continue;
  try {
    const tiff = readers[ext](buf);
    if (tiff !== null && tiffHasGps(buf, tiff)) failures.push(`${name}: EXIF に位置情報がある`);
  } catch {
    failures.push(`${name}: EXIF を読めない。書き出し直す`);
  }
}

if (failures.length > 0) {
  console.error("公開する画像に、位置情報が残っています（docs/rules/content.md 2章）。消してから置く。");
  for (const f of failures) console.error(`  ${f}`);
  process.exit(1);
}

function* walk(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!skipped.has(entry.name)) yield* walk(path);
    } else if (entry.isFile()) yield path;
  }
}

// TIFF の最初の欄（IFD0）に、GPS の欄への道（タグ 0x8825）があるか
function tiffHasGps(buf, start) {
  const order = buf.toString("latin1", start, start + 2);
  if (order !== "II" && order !== "MM") throw new Error("not TIFF");
  const le = order === "II";
  const u16 = (at) => (le ? buf.readUInt16LE(at) : buf.readUInt16BE(at));
  const u32 = (at) => (le ? buf.readUInt32LE(at) : buf.readUInt32BE(at));
  if (u16(start + 2) !== 42) throw new Error("not TIFF");

  const ifd = start + u32(start + 4);
  const count = u16(ifd);
  for (let i = 0; i < count; i++) {
    if (u16(ifd + 2 + i * 12) === 0x8825) return true;
  }
  return false;
}

// JPEG：APP1 の「Exif\0\0」のあとが TIFF
function jpegTiff(buf) {
  if (buf.readUInt16BE(0) !== 0xffd8) throw new Error("not JPEG");
  let at = 2;
  while (at + 4 <= buf.length) {
    if (buf[at] !== 0xff) throw new Error("broken JPEG");
    const marker = buf[at + 1];
    // 画像の本体（SOS）か終わり（EOI）に来たら、そこから先に EXIF は無い
    if (marker === 0xda || marker === 0xd9) return null;
    const length = buf.readUInt16BE(at + 2);
    if (marker === 0xe1 && buf.toString("latin1", at + 4, at + 10) === "Exif\0\0") return at + 10;
    at += 2 + length;
  }
  return null;
}

// PNG：eXIf チャンクの中身が TIFF
function pngTiff(buf) {
  let at = 8;
  while (at + 8 <= buf.length) {
    const length = buf.readUInt32BE(at);
    const type = buf.toString("latin1", at + 4, at + 8);
    if (type === "eXIf") return at + 8;
    if (type === "IEND") return null;
    at += 12 + length;
  }
  return null;
}

// WebP：EXIF チャンクの中身が TIFF。頭に「Exif\0\0」を付ける書き出し方もある
function webpTiff(buf) {
  if (buf.toString("latin1", 0, 4) !== "RIFF" || buf.toString("latin1", 8, 12) !== "WEBP") {
    throw new Error("not WebP");
  }
  let at = 12;
  while (at + 8 <= buf.length) {
    const type = buf.toString("latin1", at, at + 4);
    const length = buf.readUInt32LE(at + 4);
    if (type === "EXIF") {
      const data = at + 8;
      return buf.toString("latin1", data, data + 6) === "Exif\0\0" ? data + 6 : data;
    }
    at += 8 + length + (length % 2);
  }
  return null;
}
