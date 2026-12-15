import type {
  ElementPair,
  ElementPairArray,
  MultiScanArrayT,
} from "./../../../../../shared_components/types";

export type BaseData = {
  scans: MultiScanArrayT;
  outputFolder: string;
};

export type XrdData = BaseData & {
  xrdProcessConfigUpload: string;
};

export type XrfData = BaseData & {
  pathToStack: string;
  stacking: boolean;
  normalise: boolean;
  multiEdge: ElementPairArray;
  alignElement: ElementPair;
  alignmentSection: string;
  reconsMethod: string;
  cor: string;
  alignmentBand: string;
};

export type XanesPointData = {
  scanNumber: string;
  outputFolder: string;
  edgeElement: ElementPair;
};

export type SparseXanesData = BaseData & {
  edgeElement: ElementPair;
};

export type XanesData = SparseXanesData & {
  normalise: boolean;
  alignElement: ElementPair;
  method: string;
  brute: boolean;
  max_fractional_shift: string;
};
