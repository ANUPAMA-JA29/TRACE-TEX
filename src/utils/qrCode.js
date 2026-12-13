// Pure JavaScript ISO/IEC 18004 QR Code encoder (Byte mode, Error Correction M)
// Generates standard scannable QR code matrices without external runtime dependencies.

const EXP_TABLE = new Uint8Array(256);
const LOG_TABLE = new Uint8Array(256);

(() => {
  let value = 1;
  for (let i = 0; i < 255; i += 1) {
    EXP_TABLE[i] = value;
    LOG_TABLE[value] = i;
    value <<= 1;
    if (value & 0x100) {
      value ^= 0x11d;
    }
  }
  EXP_TABLE[255] = EXP_TABLE[0];
})();

function gfMul(a, b) {
  if (a === 0 || b === 0) return 0;
  return EXP_TABLE[(LOG_TABLE[a] + LOG_TABLE[b]) % 255];
}

function buildGeneratorPoly(ecCount) {
  let poly = [1];
  for (let i = 0; i < ecCount; i += 1) {
    const next = new Array(poly.length + 1).fill(0);
    const factor = EXP_TABLE[i];
    for (let j = 0; j < poly.length; j += 1) {
      next[j] ^= poly[j];
      next[j + 1] ^= gfMul(poly[j], factor);
    }
    poly = next;
  }
  return poly;
}

function computeEcCodewords(data, ecCount) {
  const gen = buildGeneratorPoly(ecCount);
  const buffer = new Array(data.length + ecCount).fill(0);
  for (let i = 0; i < data.length; i += 1) {
    buffer[i] = data[i];
  }

  for (let i = 0; i < data.length; i += 1) {
    const coef = buffer[i];
    if (coef !== 0) {
      for (let j = 0; j < gen.length; j += 1) {
        buffer[i + j] ^= gfMul(gen[j], coef);
      }
    }
  }

  return buffer.slice(data.length);
}

// Versions 1..10 at Error Correction Level M (15% recovery)
// [totalDataCodewords, ecCodewordsPerBlock, group1Blocks, group1Data, group2Blocks, group2Data, remainderBits]
const VERSION_SPECS_M = {
  1: [16, 10, 1, 16, 0, 0, 0],
  2: [28, 16, 1, 28, 0, 0, 7],
  3: [44, 26, 1, 44, 0, 0, 7],
  4: [64, 18, 2, 32, 0, 0, 7],
  5: [86, 24, 2, 43, 0, 0, 7],
  6: [108, 16, 4, 27, 0, 0, 7],
  7: [124, 18, 4, 31, 0, 0, 0],
  8: [154, 22, 2, 38, 2, 39, 0],
  9: [182, 22, 3, 36, 2, 37, 0],
  10: [216, 26, 4, 43, 1, 44, 0],
};

const ALIGNMENT_LOCATIONS = {
  1: [],
  2: [6, 18],
  3: [6, 22],
  4: [6, 26],
  5: [6, 30],
  6: [6, 34],
  7: [6, 22, 38],
  8: [6, 24, 42],
  9: [6, 26, 46],
  10: [6, 28, 50],
};

function encodeUtf8Bytes(text) {
  if (typeof TextEncoder !== 'undefined') {
    return Array.from(new TextEncoder().encode(text));
  }
  const bytes = [];
  for (let i = 0; i < text.length; i += 1) {
    bytes.push(text.charCodeAt(i) & 0xff);
  }
  return bytes;
}

function selectVersion(byteLength) {
  for (let v = 1; v <= 10; v += 1) {
    const [totalDataCodewords] = VERSION_SPECS_M[v];
    const charCountBits = v <= 9 ? 8 : 16;
    const headerBits = 4 + charCountBits;
    const capacityBytes = Math.floor((totalDataCodewords * 8 - headerBits) / 8);
    if (byteLength <= capacityBytes) {
      return v;
    }
  }
  throw new Error('QR payload exceeds supported length.');
}

function encodeDataCodewords(bytes, version) {
  const [totalDataCodewords] = VERSION_SPECS_M[version];
  const charCountBits = version <= 9 ? 8 : 16;
  const bits = [];

  const pushBits = (val, length) => {
    for (let i = length - 1; i >= 0; i -= 1) {
      bits.push((val >>> i) & 1);
    }
  };

  // Byte mode indicator: 0100
  pushBits(0b0100, 4);
  pushBits(bytes.length, charCountBits);
  for (let i = 0; i < bytes.length; i += 1) {
    pushBits(bytes[i], 8);
  }

  const maxBits = totalDataCodewords * 8;
  const terminatorLen = Math.min(4, maxBits - bits.length);
  pushBits(0, terminatorLen);

  while (bits.length % 8 !== 0) {
    bits.push(0);
  }

  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0;
    for (let b = 0; b < 8; b += 1) {
      byte = (byte << 1) | bits[i + b];
    }
    codewords.push(byte);
  }

  const padBytes = [0xec, 0x11];
  let padIdx = 0;
  while (codewords.length < totalDataCodewords) {
    codewords.push(padBytes[padIdx % 2]);
    padIdx += 1;
  }

  return codewords;
}

function buildFinalBitStream(dataCodewords, version) {
  const [, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data, remainderBits] =
    VERSION_SPECS_M[version];

  const dataBlocks = [];
  const ecBlocks = [];
  let offset = 0;

  for (let i = 0; i < g1Blocks; i += 1) {
    const block = dataCodewords.slice(offset, offset + g1Data);
    offset += g1Data;
    dataBlocks.push(block);
    ecBlocks.push(computeEcCodewords(block, ecPerBlock));
  }

  for (let i = 0; i < g2Blocks; i += 1) {
    const block = dataCodewords.slice(offset, offset + g2Data);
    offset += g2Data;
    dataBlocks.push(block);
    ecBlocks.push(computeEcCodewords(block, ecPerBlock));
  }

  const interleaved = [];
  const maxDataLen = Math.max(g1Data, g2Data);
  for (let i = 0; i < maxDataLen; i += 1) {
    for (let b = 0; b < dataBlocks.length; b += 1) {
      if (i < dataBlocks[b].length) {
        interleaved.push(dataBlocks[b][i]);
      }
    }
  }

  for (let i = 0; i < ecPerBlock; i += 1) {
    for (let b = 0; b < ecBlocks.length; b += 1) {
      interleaved.push(ecBlocks[b][i]);
    }
  }

  const bitStream = [];
  for (let i = 0; i < interleaved.length; i += 1) {
    const byte = interleaved[i];
    for (let bit = 7; bit >= 0; bit -= 1) {
      bitStream.push((byte >>> bit) & 1);
    }
  }

  for (let i = 0; i < remainderBits; i += 1) {
    bitStream.push(0);
  }

  return bitStream;
}

function createMatrix(size) {
  return Array.from({ length: size }, () => new Array(size).fill(null));
}

function createBoolMatrix(size) {
  return Array.from({ length: size }, () => new Array(size).fill(false));
}

function placeFinderPattern(matrix, reserved, row, col) {
  const size = matrix.length;
  for (let r = -1; r <= 7; r += 1) {
    for (let c = -1; c <= 7; c += 1) {
      const rr = row + r;
      const cc = col + c;
      if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;

      const isSeparator = r === -1 || r === 7 || c === -1 || c === 7;
      const isOuter = r === 0 || r === 6 || c === 0 || c === 6;
      const isInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;

      matrix[rr][cc] = !isSeparator && (isOuter || isInner);
      reserved[rr][cc] = true;
    }
  }
}

function placeAlignmentPattern(matrix, reserved, centerR, centerC) {
  for (let r = -2; r <= 2; r += 1) {
    for (let c = -2; c <= 2; c += 1) {
      const rr = centerR + r;
      const cc = centerC + c;
      if (reserved[rr][cc]) return;
    }
  }

  for (let r = -2; r <= 2; r += 1) {
    for (let c = -2; c <= 2; c += 1) {
      const rr = centerR + r;
      const cc = centerC + c;
      const dist = Math.max(Math.abs(r), Math.abs(c));
      matrix[rr][cc] = dist === 2 || dist === 0;
      reserved[rr][cc] = true;
    }
  }
}

function placeFunctionPatterns(version) {
  const size = version * 4 + 17;
  const matrix = createMatrix(size);
  const reserved = createBoolMatrix(size);

  placeFinderPattern(matrix, reserved, 0, 0);
  placeFinderPattern(matrix, reserved, 0, size - 7);
  placeFinderPattern(matrix, reserved, size - 7, 0);

  // Alignment patterns
  const locs = ALIGNMENT_LOCATIONS[version];
  for (let i = 0; i < locs.length; i += 1) {
    for (let j = 0; j < locs.length; j += 1) {
      placeAlignmentPattern(matrix, reserved, locs[i], locs[j]);
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i += 1) {
    const bit = i % 2 === 0;
    if (!reserved[6][i]) {
      matrix[6][i] = bit;
      reserved[6][i] = true;
    }
    if (!reserved[i][6]) {
      matrix[i][6] = bit;
      reserved[i][6] = true;
    }
  }

  // Dark module
  matrix[4 * version + 9][8] = true;
  reserved[4 * version + 9][8] = true;

  // Reserve format info areas
  for (let i = 0; i < 9; i += 1) {
    if (i !== 6) {
      reserved[8][i] = true;
      reserved[i][8] = true;
    }
  }
  for (let i = size - 8; i < size; i += 1) {
    reserved[8][i] = true;
    reserved[i][8] = true;
  }

  // Version info areas for versions >= 7
  if (version >= 7) {
    for (let i = 0; i < 6; i += 1) {
      for (let j = 0; j < 3; j += 1) {
        reserved[i][size - 11 + j] = true;
        reserved[size - 11 + j][i] = true;
      }
    }
  }

  return { matrix, reserved, size };
}

function computeFormatBits(maskPattern) {
  // Error correction M = 00
  const data = (0b00 << 3) | maskPattern;
  let rem = data << 10;
  const poly = 0b10100110111;
  for (let i = 14; i >= 10; i -= 1) {
    if ((rem >>> i) & 1) {
      rem ^= poly << (i - 10);
    }
  }
  return ((data << 10) | rem) ^ 0b101010000010010;
}

function computeVersionBits(version) {
  let rem = version << 12;
  const poly = 0b1111100100101;
  for (let i = 17; i >= 12; i -= 1) {
    if ((rem >>> i) & 1) {
      rem ^= poly << (i - 12);
    }
  }
  return (version << 12) | rem;
}

function applyFormatAndVersionInfo(matrix, version, maskPattern) {
  const size = matrix.length;
  const format = computeFormatBits(maskPattern);

  for (let i = 0; i < 15; i += 1) {
    const bit = ((format >>> i) & 1) === 1;

    // Vertical strip
    if (i < 6) {
      matrix[i][8] = bit;
    } else if (i < 8) {
      matrix[i + 1][8] = bit;
    } else {
      matrix[size - 15 + i][8] = bit;
    }

    // Horizontal strip
    if (i < 8) {
      matrix[8][size - 1 - i] = bit;
    } else if (i < 9) {
      matrix[8][15 - i] = bit;
    } else {
      matrix[8][14 - i] = bit;
    }
  }

  if (version >= 7) {
    const versionBits = computeVersionBits(version);
    for (let i = 0; i < 18; i += 1) {
      const bit = ((versionBits >>> i) & 1) === 1;
      const r = Math.floor(i / 3);
      const c = size - 11 + (i % 3);
      matrix[r][c] = bit;
      matrix[c][r] = bit;
    }
  }
}

function shouldMask(maskPattern, row, col) {
  switch (maskPattern) {
    case 0:
      return (row + col) % 2 === 0;
    case 1:
      return row % 2 === 0;
    case 2:
      return col % 3 === 0;
    case 3:
      return (row + col) % 3 === 0;
    case 4:
      return (Math.floor(row / 2) + Math.floor(col / 3)) % 2 === 0;
    case 5:
      return ((row * col) % 2) + ((row * col) % 3) === 0;
    case 6:
      return (((row * col) % 2) + ((row * col) % 3)) % 2 === 0;
    case 7:
    default:
      return (((row + col) % 2) + ((row * col) % 3)) % 2 === 0;
  }
}

function placeDataBits(baseMatrix, reserved, bitStream, maskPattern) {
  const size = baseMatrix.length;
  const matrix = baseMatrix.map((row) => row.slice());
  let bitIdx = 0;
  let goingUp = true;

  for (let col = size - 1; col >= 1; col -= 2) {
    if (col === 6) col = 5;

    for (let step = 0; step < size; step += 1) {
      const row = goingUp ? size - 1 - step : step;

      for (let offset = 0; offset < 2; offset += 1) {
        const c = col - offset;
        if (reserved[row][c]) continue;

        const bit = bitIdx < bitStream.length ? bitStream[bitIdx] === 1 : false;
        bitIdx += 1;
        matrix[row][c] = shouldMask(maskPattern, row, c) ? !bit : bit;
      }
    }

    goingUp = !goingUp;
  }

  return matrix;
}

function calculatePenalty(matrix) {
  const size = matrix.length;
  let penalty = 0;

  // Rule 1: 5+ consecutive same-color modules in rows and columns
  for (let r = 0; r < size; r += 1) {
    let runColor = matrix[r][0];
    let runLen = 1;
    for (let c = 1; c < size; c += 1) {
      if (matrix[r][c] === runColor) {
        runLen += 1;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = matrix[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  for (let c = 0; c < size; c += 1) {
    let runColor = matrix[0][c];
    let runLen = 1;
    for (let r = 1; r < size; r += 1) {
      if (matrix[r][c] === runColor) {
        runLen += 1;
      } else {
        if (runLen >= 5) penalty += 3 + (runLen - 5);
        runColor = matrix[r][c];
        runLen = 1;
      }
    }
    if (runLen >= 5) penalty += 3 + (runLen - 5);
  }

  // Rule 2: 2x2 blocks
  for (let r = 0; r < size - 1; r += 1) {
    for (let c = 0; c < size - 1; c += 1) {
      const color = matrix[r][c];
      if (
        matrix[r][c + 1] === color &&
        matrix[r + 1][c] === color &&
        matrix[r + 1][c + 1] === color
      ) {
        penalty += 3;
      }
    }
  }

  // Rule 3: Finder-like 1:1:3:1:1 patterns
  const matchPattern = (line, start, pattern) => {
    for (let i = 0; i < pattern.length; i += 1) {
      if (line[start + i] !== pattern[i]) return false;
    }
    return true;
  };
  const patA = [true, false, true, true, true, false, true, false, false, false, false];
  const patB = [false, false, false, false, true, false, true, true, true, false, true];

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c <= size - 11; c += 1) {
      if (matchPattern(matrix[r], c, patA) || matchPattern(matrix[r], c, patB)) {
        penalty += 40;
      }
    }
  }

  for (let c = 0; c < size; c += 1) {
    const colArr = new Array(size);
    for (let r = 0; r < size; r += 1) colArr[r] = matrix[r][c];
    for (let r = 0; r <= size - 11; r += 1) {
      if (matchPattern(colArr, r, patA) || matchPattern(colArr, r, patB)) {
        penalty += 40;
      }
    }
  }

  // Rule 4: Dark/light ratio
  let darkCount = 0;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (matrix[r][c]) darkCount += 1;
    }
  }
  const percent = (darkCount * 100) / (size * size);
  const prevMultiple = Math.floor(percent / 5) * 5;
  const nextMultiple = Math.ceil(percent / 5) * 5;
  penalty += Math.min(Math.abs(prevMultiple - 50) / 5, Math.abs(nextMultiple - 50) / 5) * 10;

  return penalty;
}

export function generateQrMatrix(text) {
  const payload = String(text || '');
  const bytes = encodeUtf8Bytes(payload);
  const version = selectVersion(bytes.length);
  const dataCodewords = encodeDataCodewords(bytes, version);
  const bitStream = buildFinalBitStream(dataCodewords, version);
  const { matrix: baseMatrix, reserved, size } = placeFunctionPatterns(version);

  let bestMatrix = null;
  let bestPenalty = Infinity;

  for (let maskPattern = 0; maskPattern < 8; maskPattern += 1) {
    const candidate = placeDataBits(baseMatrix, reserved, bitStream, maskPattern);
    applyFormatAndVersionInfo(candidate, version, maskPattern);
    const penalty = calculatePenalty(candidate);
    if (penalty < bestPenalty) {
      bestPenalty = penalty;
      bestMatrix = candidate;
    }
  }

  return {
    version,
    size,
    modules: bestMatrix,
  };
}
