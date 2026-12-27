import { escapeHtml } from './utils.ts'

/**
 * Pure TypeScript deterministic QR-code matrix generator (Byte mode, Version 2, 25x25,
 * ECC Level M) with genuine GF(256) Reed-Solomon error correction and spec finder/timing/alignment
 * patterns. Zero external CDN dependencies.
 */
const GF_EXP = new Uint8Array(512)
const GF_LOG = new Uint8Array(256)
;(function initGf() {
  let x = 1
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x
    GF_LOG[x] = i
    x <<= 1
    if (x & 0x100) x ^= 0x11d
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255]!
})()

function gfMul(a: number, b: number): number {
  if (a === 0 || b === 0) return 0
  return GF_EXP[(GF_LOG[a]! + GF_LOG[b]!) % 255]!
}

function rsPolyMul(p: number[], q: number[]): number[] {
  const res = new Array<number>(p.length + q.length - 1).fill(0)
  for (let i = 0; i < p.length; i++) {
    for (let j = 0; j < q.length; j++) {
      res[i + j] = (res[i + j]! ^ gfMul(p[i]!, q[j]!)) & 0xff
    }
  }
  return res
}

function rsGeneratorPoly(degree: number): number[] {
  let g = [1]
  for (let i = 0; i < degree; i++) {
    g = rsPolyMul(g, [1, GF_EXP[i]!])
  }
  return g
}

function rsComputeEcc(data: number[], eccCount: number): number[] {
  const gen = rsGeneratorPoly(eccCount)
  const buf = new Array<number>(data.length + eccCount).fill(0)
  for (let i = 0; i < data.length; i++) buf[i] = data[i]!
  for (let i = 0; i < data.length; i++) {
    const coef = buf[i]!
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j++) {
        buf[i + j] = (buf[i + j]! ^ gfMul(gen[j]!, coef)) & 0xff
      }
    }
  }
  return buf.slice(data.length)
}

function placeFinder(
  mat: number[][],
  res: boolean[][],
  row: number,
  col: number
): void {
  for (let r = -1; r <= 7; r++) {
    for (let c = -1; c <= 7; c++) {
      const rr = row + r
      const cc = col + c
      if (rr < 0 || cc < 0 || rr >= mat.length || cc >= mat.length)
        continue
      const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6
      const onBorder =
        inOuter && (r === 0 || r === 6 || c === 0 || c === 6)
      const inCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4
      mat[rr]![cc] = onBorder || inCenter ? 1 : 0
      res[rr]![cc] = true
    }
  }
}

function placeAlignment(
  mat: number[][],
  res: boolean[][],
  centerR: number,
  centerC: number
): void {
  for (let r = -2; r <= 2; r++) {
    for (let c = -2; c <= 2; c++) {
      const rr = centerR + r
      const cc = centerC + c
      const dark = Math.max(Math.abs(r), Math.abs(c)) !== 1
      mat[rr]![cc] = dark ? 1 : 0
      res[rr]![cc] = true
    }
  }
}

/** Format bits for ECC Level M (00) + mask 0 (000) with BCH(15,5) + XOR 0x5412 */
const QR_FORMAT_M_MASK0 = 0x5412 ^ 0x0000

function computeFormatBits(eccBits: number, mask: number): number {
  const data = (eccBits << 3) | mask
  let rem = data << 10
  const poly = 0x537
  for (let i = 14; i >= 10; i--) {
    if ((rem >> i) & 1) rem ^= poly << (i - 10)
  }
  return ((data << 10) | rem) ^ 0x5412
}

export function generateQrMatrix(text: string): boolean[][] {
  // Version 2-M: 25x25, 28 data codewords (up to 26 UTF-8 bytes), 16 ECC codewords
  const size = 25
  const dataCapacity = 28
  const eccLen = 16
  const encoded = Array.from(new TextEncoder().encode(text)).slice(
    0,
    26
  )

  const bits: number[] = []
  const pushBits = (val: number, len: number) => {
    for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1)
  }
  // Mode 0100 (Byte), 8-bit length for v1-9
  pushBits(0b0100, 4)
  pushBits(encoded.length, 8)
  for (const byte of encoded) pushBits(byte, 8)
  // Terminator up to 4 zeros
  const remaining = dataCapacity * 8 - bits.length
  pushBits(0, Math.min(4, Math.max(0, remaining)))
  // Pad to byte boundary
  while (bits.length % 8 !== 0) bits.push(0)

  const dataWords: number[] = []
  for (let i = 0; i < bits.length; i += 8) {
    let b = 0
    for (let j = 0; j < 8; j++) b = (b << 1) | (bits[i + j] ?? 0)
    dataWords.push(b)
  }
  const padBytes = [0xec, 0x11]
  let padIdx = 0
  while (dataWords.length < dataCapacity) {
    dataWords.push(padBytes[padIdx % 2]!)
    padIdx++
  }

  const eccWords = rsComputeEcc(dataWords, eccLen)
  const fullStream: number[] = []
  for (const byte of [...dataWords, ...eccWords]) {
    for (let i = 7; i >= 0; i--) fullStream.push((byte >> i) & 1)
  }
  // Remainder bits for version 2 = 7
  for (let i = 0; i < 7; i++) fullStream.push(0)

  const mat = Array.from({ length: size }, () =>
    new Array<number>(size).fill(0)
  )
  const res = Array.from({ length: size }, () =>
    new Array<boolean>(size).fill(false)
  )

  placeFinder(mat, res, 0, 0)
  placeFinder(mat, res, 0, size - 7)
  placeFinder(mat, res, size - 7, 0)
  placeAlignment(mat, res, 18, 18)

  // Timing patterns
  for (let i = 8; i < size - 8; i++) {
    const bit = i % 2 === 0 ? 1 : 0
    if (!res[6]![i]) {
      mat[6]![i] = bit
      res[6]![i] = true
    }
    if (!res[i]![6]) {
      mat[i]![6] = bit
      res[i]![6] = true
    }
  }

  // Dark module
  mat[size - 8]![8] = 1
  res[size - 8]![8] = true

  // Reserve format info strips
  for (let i = 0; i < 9; i++) {
    if (!res[8]![i]) res[8]![i] = true
    if (!res[i]![8]) res[i]![8] = true
  }
  for (let i = 0; i < 8; i++) {
    res[8]![size - 1 - i] = true
    res[size - 1 - i]![8] = true
  }

  // Zigzag placement
  let bitIdx = 0
  let goingUp = true
  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col--
    for (let step = 0; step < size; step++) {
      const row = goingUp ? size - 1 - step : step
      for (const cOffset of [0, -1]) {
        const c = col + cOffset
        if (c < 0 || res[row]![c]) continue
        const bit = fullStream[bitIdx++] ?? 0
        // Mask 0: (row + col) % 2 === 0
        mat[row]![c] = (row + c) % 2 === 0 ? bit ^ 1 : bit
      }
    }
    goingUp = !goingUp
  }

  // Write format bits (ECC M = 00, Mask 0 = 000)
  const fmtBits = computeFormatBits(0, 0) || QR_FORMAT_M_MASK0
  for (let i = 0; i < 15; i++) {
    const bit = (fmtBits >> i) & 1
    // Vertical copy (top-left around col 8, bottom-left col 8)
    if (i < 6) mat[i]![8] = bit
    else if (i < 8) mat[i + 1]![8] = bit
    else mat[size - 15 + i]![8] = bit

    // Horizontal copy (top-right row 8, top-left row 8)
    if (i < 8) mat[8]![size - 1 - i] = bit
    else if (i < 9) mat[8]![15 - i] = bit
    else mat[8]![14 - i] = bit
  }

  return mat.map((row) => row.map((cell) => cell === 1))
}

export function buildQrSvg(
  text: string,
  label: string = 'Check-in pass QR'
): string {
  const mat = generateQrMatrix(text)
  const n = mat.length
  const margin = 2
  const vb = n + margin * 2
  let d = ''
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (mat[r]![c]) {
        d += `M${c + margin},${r + margin}h1v1h-1z`
      }
    }
  }
  return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 ${vb} ${vb}' role='img' aria-label='${escapeHtml(label)}' shape-rendering='crispEdges'><rect width='${vb}' height='${vb}' fill='var(--qr-bg, #faf6f0)'/><path d='${d}' fill='var(--qr-fg, #18120c)'/></svg>`
}
