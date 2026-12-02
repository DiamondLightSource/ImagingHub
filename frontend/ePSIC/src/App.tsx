import { WorkflowForm } from "./components/workflows/WorkflowForm";
import {
  ResourceForm,
  ResourceParameters,
} from "../../shared_components/ResourceForm";
import { useState } from "react";
import { Container } from "@mui/material";

const initialResourceParams: ResourceParameters = {
  cpus: "1",
  gpus: null,
  nprocs: "8",
  memory: "16Gi",
};

export const App: React.FC = () => {
  const [resourceParams, setResourceParams] = useState<ResourceParameters>(
    initialResourceParams
  );

  return (
    <Container sx={{ mt: 3 }}>
      <WorkflowForm />
      <ResourceForm
        params={resourceParams}
        setParams={setResourceParams}
        showGpu={false}
      />
    </Container>
  );
};
