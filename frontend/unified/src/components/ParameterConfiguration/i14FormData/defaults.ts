import { blankRange } from "./../../../../../shared_components/MultiScanArray";
import { emptyEdge } from "./../../../../../shared_components/MultiEdgeArray";

import type {
  BaseData,
  XrdData,
  XrfData,
  XanesData,
  XanesPointData,
  SparseXanesData,
} from "./types";

export const baseDefaults = (): BaseData => ({
  scans: [blankRange()],
  outputFolder: "",
});

export const xrdDefaults = (): XrdData => ({
  ...baseDefaults(),
  xrdProcessConfigUpload: "",
});

export const xrfDefaults = (): XrfData => ({
  ...baseDefaults(),
  pathToStack: "",
  stacking: true,
  normalise: true,
  multiEdge: [emptyEdge()],
  alignElement: { element: "", transition: "" },
  alignmentSection: "",
  reconsMethod: "FBP",
  cor: "",
  alignmentBand: "",
});

export const xanesPointDefaults = (): XanesPointData => ({
  scanNumber: "",
  outputFolder: "",
  edgeElement: { element: "", transition: "" },
});

export const sparseXanesDefaults = (): SparseXanesData => ({
  ...baseDefaults(),
  edgeElement: { element: "", transition: "" },
});

export const xanesDefaults = (): XanesData => ({
  ...sparseXanesDefaults(),
  normalise: true,
  alignElement: { element: "", transition: "" },
  method: "mutual",
  brute: false,
  max_fractional_shift: "0.2",
});
