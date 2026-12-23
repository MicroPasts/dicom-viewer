import dicomParser from 'dicom-parser';
import * as jpegLossless from 'jpeg-lossless-decoder-js';

/**
 * Supported Transfer Syntax UIDs in pure JS.
 */
const SUPPORTED_TRANSFER_SYNTAXES = new Set([
  '1.2.840.10008.1.2',       // Implicit VR Little Endian
  '1.2.840.10008.1.2.1',     // Explicit VR Little Endian
  '1.2.840.10008.1.2.2',     // Explicit VR Big Endian
  '1.2.840.10008.1.2.5',     // RLE Lossless
  '1.2.840.10008.1.2.4.57',  // JPEG Lossless
  '1.2.840.10008.1.2.4.70',  // JPEG Lossless First-Order Prediction
]);

const JPEG_LOSSLESS_SYNTAXES = new Set([
  '1.2.840.10008.1.2.4.57',
  '1.2.840.10008.1.2.4.70',
]);

function readString(dataSet, tag) {
  try {
    const val = dataSet.string(tag);
    return val ? val.replace(/\0/g, '').trim() : undefined;
  } catch {
    return undefined;
  }
}

function readNumber(dataSet, tag, fallback = undefined) {
  try {
    const str = readString(dataSet, tag);
    if (!str) return fallback;
    const first = str.split('\\')[0];
    const num = Number(first);
    return Number.isFinite(num) ? num : fallback;
  } catch {
    return fallback;
  }
}

function readNumberArray(dataSet, tag) {
  try {
    const str = readString(dataSet, tag);
    if (!str) return undefined;
    const arr = str.split('\\').map(Number);
    return arr.every(Number.isFinite) ? arr : undefined;
  } catch {
    return undefined;
  }
}

function readUint16(dataSet, tag, fallback = undefined) {
  try {
    const val = dataSet.uint16(tag);
    return val !== undefined ? val : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Decode RLE Lossless pixel data (Transfer Syntax 1.2.840.10008.1.2.5)
 */
function decodeRLE(byteArray, pixelDataElement, rows, cols, bitsAllocated) {
  const offset = pixelDataElement.dataOffset;
  const view = new DataView(byteArray.buffer, byteArray.byteOffset + offset, pixelDataElement.length);
  const numSegments = view.getUint32(0, true);
  const segmentOffsets = [];
  for (let i = 0; i < numSegments; i++) {
    segmentOffsets.push(view.getUint32((i + 1) * 4, true));
  }

  const numPixels = rows * cols;
  const bytesPerSample = bitsAllocated / 8;
  const output = new Uint8Array(numPixels * bytesPerSample);

  for (let seg = 0; seg < Math.min(numSegments, bytesPerSample); seg++) {
    const start = segmentOffsets[seg];
    const end = seg + 1 < numSegments ? segmentOffsets[seg + 1] : pixelDataElement.length;
    let src = start;
    let dst = 0;

    while (src < end && dst < numPixels) {
      const n = view.getInt8(src++);
      if (n >= 0) {
        const count = n + 1;
        for (let k = 0; k < count && dst < numPixels && src < end; k++) {
          // Big-endian byte order per RLE spec: segment 0 is MSB
          const bytePos = bytesPerSample - 1 - seg;
          output[dst * bytesPerSample + bytePos] = byteArray[offset + src++];
          dst++;
        }
      } else if (n >= -127) {
        const count = -n + 1;
        const val = byteArray[offset + src++];
        const bytePos = bytesPerSample - 1 - seg;
        for (let k = 0; k < count && dst < numPixels; k++) {
          output[dst * bytesPerSample + bytePos] = val;
          dst++;
        }
      }
    }
  }

  return output;
}

/**
 * Decode a single frame of pixel data into a Float32Array of HU/intensity values.
 */
function decodeFrameScalars({
  dataSet,
  byteArray,
  pixelDataElement,
  transferSyntaxUID,
  frameIndex,
  rows,
  cols,
  bitsAllocated,
  pixelRepresentation,
  samplesPerPixel,
  photometricInterpretation,
  rescaleSlope,
  rescaleIntercept,
}) {
  const numPixels = rows * cols;
  const isBigEndian = transferSyntaxUID === '1.2.840.10008.1.2.2';
  const scalars = new Float32Array(numPixels);

  if (JPEG_LOSSLESS_SYNTAXES.has(transferSyntaxUID)) {
    const frameBytes = dicomParser.readEncapsulatedImageFrame(
      dataSet,
      pixelDataElement,
      frameIndex
    );
    const DecoderCtor = jpegLossless.Decoder || jpegLossless;
    const decoder = new DecoderCtor();
    const decodedBuf = decoder.decode(
      frameBytes.buffer,
      frameBytes.byteOffset,
      frameBytes.byteLength
    );
    const rawView =
      bitsAllocated <= 8
        ? new Uint8Array(decodedBuf)
        : pixelRepresentation === 1
          ? new Int16Array(decodedBuf)
          : new Uint16Array(decodedBuf);
    for (let i = 0; i < Math.min(numPixels, rawView.length); i++) {
      scalars[i] = rawView[i] * rescaleSlope + rescaleIntercept;
    }
  } else {
    let rawBytes;
    if (transferSyntaxUID === '1.2.840.10008.1.2.5') {
      if (pixelDataElement.encapsulatedPixelData) {
        const frameBytes = dicomParser.readEncapsulatedImageFrame(
          dataSet,
          pixelDataElement,
          frameIndex
        );
        rawBytes = decodeRLE(
          frameBytes,
          { dataOffset: 0, length: frameBytes.length },
          rows,
          cols,
          bitsAllocated
        );
      } else {
        rawBytes = decodeRLE(byteArray, pixelDataElement, rows, cols, bitsAllocated);
      }
    } else {
      const bytesPerFrame = numPixels * samplesPerPixel * (bitsAllocated / 8);
      const frameOffset = pixelDataElement.dataOffset + frameIndex * bytesPerFrame;
      rawBytes = byteArray.subarray(frameOffset, frameOffset + bytesPerFrame);
    }

    const view = new DataView(rawBytes.buffer, rawBytes.byteOffset, rawBytes.byteLength);
    if (bitsAllocated === 8) {
      for (let i = 0; i < numPixels; i++) {
        const raw = pixelRepresentation === 1 ? view.getInt8(i) : view.getUint8(i);
        scalars[i] = raw * rescaleSlope + rescaleIntercept;
      }
    } else if (bitsAllocated === 16) {
      const stride = samplesPerPixel * 2;
      for (let i = 0; i < numPixels; i++) {
        const byteIdx = i * stride;
        if (byteIdx + 1 >= view.byteLength) break;
        const raw =
          pixelRepresentation === 1
            ? view.getInt16(byteIdx, !isBigEndian)
            : view.getUint16(byteIdx, !isBigEndian);
        scalars[i] = raw * rescaleSlope + rescaleIntercept;
      }
    } else if (bitsAllocated === 32) {
      const stride = samplesPerPixel * 4;
      for (let i = 0; i < numPixels; i++) {
        const byteIdx = i * stride;
        if (byteIdx + 3 >= view.byteLength) break;
        const raw =
          pixelRepresentation === 1
            ? view.getInt32(byteIdx, !isBigEndian)
            : view.getUint32(byteIdx, !isBigEndian);
        scalars[i] = raw * rescaleSlope + rescaleIntercept;
      }
    } else {
      throw new Error(`Unsupported BitsAllocated (${bitsAllocated}).`);
    }
  }

  if (photometricInterpretation === 'MONOCHROME1') {
    let minV = Infinity;
    let maxV = -Infinity;
    for (let i = 0; i < numPixels; i++) {
      if (scalars[i] < minV) minV = scalars[i];
      if (scalars[i] > maxV) maxV = scalars[i];
    }
    for (let i = 0; i < numPixels; i++) {
      scalars[i] = maxV + minV - scalars[i];
    }
  }

  return scalars;
}

/**
 * Parse a single or multi-frame DICOM Part 10 ArrayBuffer into an array of slice objects.
 */
export function parseDicomFrames(arrayBuffer, fileName = 'slice.dcm') {
  const byteArray = new Uint8Array(arrayBuffer);
  let dataSet;
  try {
    dataSet = dicomParser.parseDicom(byteArray);
  } catch (err) {
    throw new Error(`Failed to parse "${fileName}" as DICOM: ${err.message || err}`);
  }

  const transferSyntaxUID = readString(dataSet, 'x00020010') || '1.2.840.10008.1.2.1';
  if (!SUPPORTED_TRANSFER_SYNTAXES.has(transferSyntaxUID)) {
    throw new Error(
      `Unsupported DICOM Transfer Syntax (${transferSyntaxUID}) in "${fileName}". ` +
        'Supported syntaxes: Uncompressed (Implicit/Explicit VR Little/Big Endian), RLE Lossless, and JPEG Lossless.'
    );
  }

  const rows = readUint16(dataSet, 'x00280010');
  const cols = readUint16(dataSet, 'x00280011');
  if (!rows || !cols) {
    throw new Error(`Missing Rows/Columns in "${fileName}".`);
  }

  const bitsAllocated = readUint16(dataSet, 'x00280100', 16);
  const pixelRepresentation = readUint16(dataSet, 'x00280103', 0);
  const samplesPerPixel = readUint16(dataSet, 'x00280002', 1);
  const photometricInterpretation = readString(dataSet, 'x00280004') || 'MONOCHROME2';
  const numberOfFrames = Math.max(1, readNumber(dataSet, 'x00280008', 1));

  const pixelDataElement = dataSet.elements.x7fe00010;
  if (!pixelDataElement) {
    throw new Error(`No PixelData (7FE0,0010) found in "${fileName}".`);
  }

  const rescaleSlope = readNumber(dataSet, 'x00281053', 1);
  const rescaleIntercept = readNumber(dataSet, 'x00281052', 0);
  const pixelSpacing = readNumberArray(dataSet, 'x00280030') || [1, 1];
  const sliceThickness = readNumber(dataSet, 'x00180050', 1);
  const spacingBetweenSlices = readNumber(dataSet, 'x00180088', sliceThickness);
  const imagePositionPatient = readNumberArray(dataSet, 'x00200032') || [0, 0, 0];
  const imageOrientationPatient = readNumberArray(dataSet, 'x00200037') || [1, 0, 0, 0, 1, 0];
  const instanceNumber = readNumber(dataSet, 'x00200013', 0);
  const sliceLocation = readNumber(dataSet, 'x00201041', imagePositionPatient[2]);
  const windowCenter = readNumber(dataSet, 'x00281050');
  const windowWidth = readNumber(dataSet, 'x00281051');

  const metadata = {
    study: {
      patientName: readString(dataSet, 'x00100010'),
      patientId: readString(dataSet, 'x00100020'),
      studyDescription: readString(dataSet, 'x00081030'),
      studyDate: readString(dataSet, 'x00080020'),
      studyTime: readString(dataSet, 'x00080030'),
      accessionNumber: readString(dataSet, 'x00080050'),
      institutionName: readString(dataSet, 'x00080080'),
      comments: readString(dataSet, 'x00104000') || readString(dataSet, 'x00204000'),
    },
    series: {
      modality: readString(dataSet, 'x00080060') || 'CT',
      seriesDescription: readString(dataSet, 'x0008103e'),
      seriesNumber: readNumber(dataSet, 'x00200011'),
      bodyPartExamined: readString(dataSet, 'x00180015'),
      protocolName: readString(dataSet, 'x00181030'),
    },
    acquisition: {
      kvp: readNumber(dataSet, 'x00180060'),
      tubeCurrent: readNumber(dataSet, 'x00181151'),
      exposureTime: readNumber(dataSet, 'x00181150'),
      convolutionKernel: readString(dataSet, 'x00181210'),
      filterType: readString(dataSet, 'x00181160'),
    },
    scanner: {
      manufacturer: readString(dataSet, 'x00080070'),
      modelName: readString(dataSet, 'x00081090'),
      softwareVersions: readString(dataSet, 'x00181020'),
      stationName: readString(dataSet, 'x00081010'),
    },
    geometry: {
      rows,
      columns: cols,
      pixelSpacing,
      sliceThickness,
      spacingBetweenSlices,
      bitsAllocated,
      rescaleSlope,
      rescaleIntercept,
      photometricInterpretation,
      transferSyntaxUID,
    },
    paradata: {
      objectId: readString(dataSet, 'x00100020'),
      institution: readString(dataSet, 'x00080080'),
      scanDate: readString(dataSet, 'x00080020'),
      description: readString(dataSet, 'x00081030') || readString(dataSet, 'x0008103e'),
      licence: 'CC BY 4.0 (verify specimen rights)',
    },
  };

  const frames = [];
  for (let f = 0; f < numberOfFrames; f++) {
    const scalars = decodeFrameScalars({
      dataSet,
      byteArray,
      pixelDataElement,
      transferSyntaxUID,
      frameIndex: f,
      rows,
      cols,
      bitsAllocated,
      pixelRepresentation,
      samplesPerPixel,
      photometricInterpretation,
      rescaleSlope,
      rescaleIntercept,
    });

    frames.push({
      fileName: numberOfFrames > 1 ? `${fileName}#frame=${f + 1}` : fileName,
      rows,
      cols,
      scalars,
      pixelSpacing,
      sliceThickness,
      spacingBetweenSlices,
      imagePositionPatient: [
        imagePositionPatient[0],
        imagePositionPatient[1],
        imagePositionPatient[2] + f * (spacingBetweenSlices || sliceThickness || 1),
      ],
      imageOrientationPatient,
      instanceNumber: instanceNumber + f,
      sliceLocation: sliceLocation + f * (spacingBetweenSlices || sliceThickness || 1),
      windowCenter,
      windowWidth,
      metadata,
    });
  }

  return frames;
}

/**
 * Parse a single DICOM Part 10 ArrayBuffer into pixel data + structured metadata.
 */
export function parseDicomBuffer(arrayBuffer, fileName = 'slice.dcm') {
  return parseDicomFrames(arrayBuffer, fileName)[0];
}

/**
 * Assemble a sorted 3D volume from one or more parsed DICOM slices.
 */
export function buildVolumeFromSlices(slices) {
  if (!slices || slices.length === 0) {
    throw new Error('No valid DICOM slices to assemble.');
  }

  // Sort slices by Z position, then sliceLocation, then instanceNumber
  const sorted = [...slices].sort((a, b) => {
    const dz = (a.imagePositionPatient?.[2] ?? 0) - (b.imagePositionPatient?.[2] ?? 0);
    if (Math.abs(dz) > 1e-4) return dz;
    const dl = (a.sliceLocation ?? 0) - (b.sliceLocation ?? 0);
    if (Math.abs(dl) > 1e-4) return dl;
    return (a.instanceNumber ?? 0) - (b.instanceNumber ?? 0);
  });

  const ref = sorted[0];
  const cols = ref.cols;
  const rows = ref.rows;
  const numSlices = sorted.length;
  const sliceSize = cols * rows;

  const data = new Float32Array(sliceSize * numSlices);
  let min = Infinity;
  let max = -Infinity;

  for (let z = 0; z < numSlices; z++) {
    const s = sorted[z];
    if (s.cols !== cols || s.rows !== rows) {
      throw new Error(
        `Slice dimension mismatch at index ${z} (${s.cols}x${s.rows} vs ${cols}x${rows}).`
      );
    }
    const offset = z * sliceSize;
    data.set(s.scalars, offset);
    for (let i = 0; i < sliceSize; i++) {
      const v = s.scalars[i];
      if (v < min) min = v;
      if (v > max) max = v;
    }
  }

  let dz = ref.spacingBetweenSlices || ref.sliceThickness || 1;
  if (numSlices > 1) {
    const pos0 = sorted[0].imagePositionPatient?.[2];
    const pos1 = sorted[1].imagePositionPatient?.[2];
    if (Number.isFinite(pos0) && Number.isFinite(pos1) && Math.abs(pos1 - pos0) > 1e-4) {
      dz = Math.abs(pos1 - pos0);
    }
  }

  const dx = ref.pixelSpacing?.[1] ?? 1;
  const dy = ref.pixelSpacing?.[0] ?? 1;

  return {
    data,
    dimensions: [cols, rows, numSlices],
    spacing: [dx, dy, dz],
    origin: ref.imagePositionPatient || [0, 0, 0],
    min,
    max,
    defaultWW: ref.windowWidth ?? Math.max(1, max - min),
    defaultWL: ref.windowCenter ?? (max + min) / 2,
    slicesCount: numSlices,
    metadata: {
      ...ref.metadata,
      geometry: {
        ...ref.metadata.geometry,
        slicesCount: numSlices,
        zSpacing: dz,
      },
    },
  };
}
