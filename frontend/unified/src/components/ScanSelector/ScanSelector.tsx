/*
  Derived from: https://github.com/DiamondLightSource/xrpddatavis
  This version adds support for infinite scroll and virtualisation
*/

import React, { useRef, useState } from "react";
import { ScanSelectorTable } from "./ScanSelectorTable";
import { ScanSelectorHeader } from "./ScanSelectorHeader";
import { ScanSelectorFooter } from "./ScanSelectorFooter";
import { Box } from "@mui/material";
import { useQuery } from "@apollo/client/react";
import { INSTRUMENTSESSION_QUERY } from "../../graphql/InstrumentSessionQuery";
import { DatasetFilterInput } from "../../../../src/__generated__/types";
import { ScanDateRange, ScanNodeProcessed, SelectedScans } from "../../types";
import { getBeamlineConfig } from "../../beamline.config";
import { RowSelectionState, SortDirection } from "./types";
import { getSchemaConfig } from "../../beamline.config";

/**
 * Helper function to select all rows between two IDs
 *
 * @param {ScanNodeProcessed[]} data - Data loaded into the scan selector
 * @param {number} startId - ID of the row with the *lowest* index
 * @param {number} endId - ID of the row with the *highest* index
 * @param {RowSelectionState} rowSelectionState - Current row selection state
 * @returns {RowSelectionState} - New row selection state
 */
function multiSelect(
  data: ScanNodeProcessed[],
  startId: number,
  endId: number,
  rowSelectionState: RowSelectionState
): RowSelectionState {
  const newSelectionState = { ...rowSelectionState };

  const startIdx = data.findIndex((x) => x.id === startId);
  let endIdx = startIdx;
  while (data[endIdx].id !== endId) {
    newSelectionState[data[endIdx].id] = true;
    endIdx++;
  }
  newSelectionState[data[endIdx].id] = true;
  return newSelectionState;
}

type ScanSelectorProps = {
  sessionRef: string;
  setSelectedScans: (v: SelectedScans) => void;
};

/**
 * Scan selector component
 *
 * @param {ScanSelectorProps} props - ScanSelector props
 * @param {string} props.sessionRef - Session reference of current session
 * @param {(v: SelectedScans) => void} props.setSelectedScans - Callback that gets called when the selected scans is changed
 * @returns {React.JSX.Element} Component
 */
export const ScanSelector = ({
  sessionRef,
  setSelectedScans,
}: ScanSelectorProps): React.JSX.Element => {
  const [selectedRows, setSelectedRows] = useState<RowSelectionState>({});
  const previousRow = useRef<{ id: number; idx: number } | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>("newest");
  const [searchString, setSearchString] = useState<string | null>(null);
  const [totalLoaded, setTotalLoaded] = useState(0);
  const [loadMore, setLoadMore] = useState(false);

  const [scanDateFilter, setScanDateFilter] = useState<ScanDateRange>({});

  const { data, previousData } = useQuery(INSTRUMENTSESSION_QUERY, {
    variables: {
      reference: sessionRef,
      first: 1,
    },
    fetchPolicy: "no-cache",
  });

  const totalCount =
    data?.instrumentSessionByReference?.datasets?.totalCount ??
    previousData?.instrumentSessionByReference?.datasets?.totalCount ??
    null;
  const sessionStartTime =
    data?.instrumentSessionByReference?.startTime ??
    data?.instrumentSessionByReference?.startTime ??
    null;
  const sessionEndTime =
    data?.instrumentSessionByReference?.endTime ??
    data?.instrumentSessionByReference?.endTime ??
    null;

  const schema =
    data?.instrumentSessionByReference?.datasets?.edges?.[0]?.node?.dataSchema;

  const beamlineConfig = schema ? getSchemaConfig(schema) : null;
  const startTimePath = beamlineConfig?.startTimePath;

  const filter: DatasetFilterInput | undefined =
    searchString ||
    (startTimePath && scanDateFilter?.start && scanDateFilter?.end)
      ? {
          title: {
            contains: searchString,
          },
          data: startTimePath
            ? [
                {
                  operator: {
                    datetimeOperator: {
                      // toISOString() will always return a timestamp ending in 'Z':
                      // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Date#date_time_string_format
                      // We need to remove the 'Z' to query the graph
                      gt:
                        scanDateFilter?.start?.toISOString().replace("Z", "") ??
                        null,
                      lt:
                        scanDateFilter?.end?.toISOString().replace("Z", "") ??
                        null,
                    },
                  },
                  path: startTimePath,
                },
              ]
            : undefined,
        }
      : undefined;

  return (
    <>
      <ScanSelectorHeader
        rowSelection={selectedRows}
        totalCount={totalCount}
        setSortDirection={setSortDirection}
        sortDirection={sortDirection}
        searchString={searchString}
        setSearchString={setSearchString}
        // Session start/end times don't come with a time zone
        // Add 'Z' to set it to UTC
        startDate={sessionStartTime ? new Date(sessionStartTime + "Z") : null}
        endDate={sessionEndTime ? new Date(sessionEndTime + "Z") : null}
        dateRangeFilter={scanDateFilter}
        setDateRangeFilter={setScanDateFilter}
      />
      <Box
        sx={{
          flex: 1,
          minHeight: 170,
          display: "flex",
          flexDirection: "column",
        }}
      >
        <ScanSelectorTable
          sessionRef={sessionRef}
          sortDirection={sortDirection}
          setLoadMore={setLoadMore}
          setTotalLoaded={setTotalLoaded}
          filter={filter}
          setSelectedScans={setSelectedScans}
          onClick={(e, prev, idx, row, checkboxClick, data) => {
            if (e.shiftKey && previousRow.current != null) {
              if (previousRow.current.idx < idx) {
                // Go 'up' in index (i.e. top to bottom)
                return multiSelect(data, previousRow.current.id, row.id, prev);
              } else {
                // Go 'down' in index (i.e. bottom to top)
                return multiSelect(data, row.id, previousRow.current.id, prev);
              }
            } else if (e.ctrlKey || checkboxClick) {
              previousRow.current = { id: row.id, idx: idx };
              return {
                ...prev,
                [row.id]: !prev[row.id], // Enable multi-select if ctrl key is held down
              };
            } else {
              previousRow.current = { id: row.id, idx: idx };
              return {
                [row.id]: !prev[row.id],
              };
            }
          }}
          rowSelection={selectedRows}
          onRowSelectionChange={setSelectedRows}
        />
      </Box>

      <ScanSelectorFooter
        totalCount={totalCount}
        totalLoaded={totalLoaded}
        loadMore={loadMore}
      />
    </>
  );
};
