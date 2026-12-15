import { validateScanRange } from "./../../../../../shared_components/utils/validation";

import type {
  BaseData,
  XrdData,
  XrfData,
  XanesData,
  XanesPointData,
  SparseXanesData,
} from "./types";

export const toNumber = (v: string) => (v === "" ? "" : Number(v));

export const baseToSubmit =
  (visitDirpath: string) =>
  ({ scans, outputFolder }: BaseData) => ({
    multiScan: scans.map(({ id, ...range }) => ({
      multiScan: validateScanRange(range).parsed,
    })),
    outputFolder: visitDirpath + outputFolder,
  });

export const xrdToSubmit =
  (visitDirpath: string) =>
  ({ scans, outputFolder, xrdProcessConfigUpload }: XrdData) => ({
    ...baseToSubmit(visitDirpath)({ scans, outputFolder }),
    xrdProcessConfigUpload: visitDirpath + xrdProcessConfigUpload,
  });

export const xrfToSubmit =
  (visitDirpath: string = "") =>
  ({
    scans,
    outputFolder,
    multiEdge,
    alignElement,
    cor,
    alignmentBand,
    ...remainingParams
  }: XrfData) => ({
    ...remainingParams,
    ...baseToSubmit(visitDirpath)({ scans, outputFolder }),
    multiEdge: multiEdge.map(({ element, transition }) => ({
      edgeElement: element,
      edgeTransition: transition,
    })),
    elementToAlign: alignElement.element,
    transitionToAlign: alignElement.transition,
    cor: toNumber(cor),
    alignmentBand: toNumber(alignmentBand),
  });

export const xanesPointToSubmit =
  (visitDirpath: string) =>
  ({ scanNumber, edgeElement, outputFolder }: XanesPointData) => ({
    scanNumber: toNumber(scanNumber),
    edgeElement: edgeElement.element,
    edgeTransition: edgeElement.transition,
    outputFolder: visitDirpath + outputFolder,
  });

export const sparseXanesToSubmit =
  (visitDirpath: string) =>
  ({ scans, outputFolder, edgeElement }: SparseXanesData) => ({
    ...baseToSubmit(visitDirpath)({ scans, outputFolder }),
    edgeElement: edgeElement.element,
    edgeTransition: edgeElement.transition,
  });

export const xanesToSubmit =
  (visitDirpath: string) =>
  ({
    scans,
    outputFolder,
    edgeElement,
    alignElement,
    max_fractional_shift,
    ...remainingParams
  }: XanesData) => ({
    ...remainingParams,
    ...sparseXanesToSubmit(visitDirpath)({ scans, outputFolder, edgeElement }),
    elementToAlign: alignElement.element,
    transitionToAlign: alignElement.transition,
    max_fractional_shift: toNumber(max_fractional_shift),
  });
