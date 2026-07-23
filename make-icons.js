/* Generates icon-192.png and icon-512.png (a white check on the accent blue).
   Run once with: node make-icons.js   — no dependencies, raw PNG via zlib. */
const zlib = require('zlib'), fs = require('fs');

const BG = [108, 140, 255], FG = [255, 255, 255];

// shortest distance from point p to segment ab
function segDist(px, py, ax, ay, bx, by){
  const dx = bx-ax, dy = by-ay, L = dx*dx + dy*dy;
  let t = L ? ((px-ax)*dx + (py-ay)*dy) / L : 0;
  t = Math.max(0, Math.min(1, t));
  const cx = ax + t*dx, cy = ay + t*dy;
  return Math.hypot(px-cx, py-cy);
}

function draw(size){
  const r = size * 0.22, th = size * 0.075;          // corner radius, stroke width
  // check mark: down-stroke then up-stroke, kept inside the maskable safe zone
  const a = [size*0.30, size*0.52], b = [size*0.45, size*0.67], c = [size*0.71, size*0.36];
  const rows = [];
  for(let y = 0; y < size; y++){
    const row = Buffer.alloc(size*4 + 1);             // +1 filter byte per scanline
    for(let x = 0; x < size; x++){
      // rounded-square mask
      const qx = Math.max(r - x, x - (size - r), 0);
      const qy = Math.max(r - y, y - (size - r), 0);
      const inside = Math.hypot(qx, qy) <= r;
      const onCheck = Math.min(segDist(x, y, ...a, ...b), segDist(x, y, ...b, ...c)) <= th/2;
      const col = !inside ? [0,0,0] : onCheck ? FG : BG;
      const alpha = inside ? 255 : 0;
      const o = 1 + x*4;
      row[o] = col[0]; row[o+1] = col[1]; row[o+2] = col[2]; row[o+3] = alpha;
    }
    rows.push(row);
  }
  return Buffer.concat(rows);
}

function chunk(type, data){
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const crc = Buffer.alloc(4); crc.writeUInt32BE(crc32(body) >>> 0);
  return Buffer.concat([len, body, crc]);
}
let TBL = null;
function crc32(buf){
  if(!TBL){ TBL = new Int32Array(256);
    for(let n = 0; n < 256; n++){ let c = n;
      for(let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
      TBL[n] = c; } }
  let c = -1;
  for(const byte of buf) c = TBL[(c ^ byte) & 0xFF] ^ (c >>> 8);
  return c ^ -1;
}

function png(size, file){
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 6;                          // 8-bit RGBA
  const out = Buffer.concat([
    Buffer.from([0x89,0x50,0x4E,0x47,0x0D,0x0A,0x1A,0x0A]),
    chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(draw(size), {level: 9})),
    chunk('IEND', Buffer.alloc(0))
  ]);
  fs.writeFileSync(file, out);
  console.log(file, out.length, 'bytes');
}

png(192, 'icon-192.png');
png(512, 'icon-512.png');
