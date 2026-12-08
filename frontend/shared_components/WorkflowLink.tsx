import { Link2 } from "lucide-react";
import { IconButton, Tooltip, Typography } from "@mui/material";

import { Visit } from "@diamondlightsource/sci-react-ui";

import { iconSize } from "./data/ui";

const WorkflowLink = ({
  visit,
  workflowId,
}: {
  visit: Visit;
  workflowId: string;
}) => {
  const urlBase = import.meta.env.VITE_WORKFLOWS_GRAPHQL_HTTP_ENDPOINT.replace(
    "/graphql",
    ""
  );
  const currentVisit = `${visit.proposalCode}${visit.proposalNumber}-${visit.number}`;
  const workflowURL = `${urlBase}/workflows/${currentVisit}/${workflowId}`;
  return (
    <Tooltip title="Link to workflow">
      <IconButton
        size="small"
        aria-label="Link to workflow"
        href={workflowURL}
        target="_blank" // Open in tab
        onClick={(e) => e.stopPropagation()}
      >
        <Link2 size={iconSize} />
      </IconButton>
    </Tooltip>
  );
};

export default WorkflowLink;
