import {
  Alert,
  Button,
  FormHelperText,
  Snackbar,
  Stack,
  Typography,
} from "@mui/material";
import {
  Beamline,
  Technique,
  InstrumentSession,
  ResourceParameters,
} from "../../types";
import { SUBMIT_WORKFLOW_TEMPLATE } from "../../../../tomography/src/components/workflows/Submission";
import { useMutation, useSuspenseQuery } from "@apollo/client/react";
import { Visit } from "@diamondlightsource/sci-react-ui";
import TemplateSelector from "../ProcessingView/TemplateSelector";
import { getParamConfigComponent } from "./utils/getParamConfigComponent";
import { useState } from "react";
import {
  determineBeamlineRawDataFilepath,
  determineBeamlineVisitDirpath,
  getDefaultResourceParameters,
} from "./utils/utils";
import { PARAMETERCONFIGURATION_QUERY } from "../../graphql/ParameterConfigurationQuery";
import ResourceForm from "../ResourceForm";

type ParameterConfigurationProps = {
  technique: Technique;
  visit: Visit;
  beamline: Beamline;
  startTime: InstrumentSession["startTime"];
  scanIds: number[];
};

export const ParameterConfiguration: React.FC<ParameterConfigurationProps> = ({
  technique,
  visit,
  beamline,
  startTime,
  scanIds,
}: ParameterConfigurationProps) => {
  const { data, error } = useSuspenseQuery(PARAMETERCONFIGURATION_QUERY);
  const templateList = data.workflowTemplates.nodes.filter((t) =>
    t.name.startsWith(technique.toLowerCase())
  );

  const [template, setTemplate] = useState<string | null>(
    templateList.length > 0 ? templateList[0].name : null
  );
  const [templateParameters, setTemplateParameters] = useState<object>({});

  const [resourceParameters, setResourceParameters] =
    useState<ResourceParameters>({});
  const [notification, setNotification] = useState<
    React.ReactElement | undefined
  >(undefined);

  const [mutation] = useMutation(SUBMIT_WORKFLOW_TEMPLATE);

  if (error) console.error(`Error: ${error.message}`);

  const sessionYear = new Date(startTime as string).getFullYear();
  const visitDirpath = determineBeamlineVisitDirpath(
    beamline,
    sessionYear,
    visit
  );
  const rawDataFilepath = determineBeamlineRawDataFilepath(
    beamline,
    visitDirpath,
    scanIds[0]
  );

  const resourceDisplayList: Record<string, ResourceParameters> = {};

  templateList.forEach((t) => {
    // TODO: find a fix for "t.arguments.properties" linting error
    resourceDisplayList[t.name] = getDefaultResourceParameters(
      t.arguments.properties
    );
  });

  const handleSubmitJob = () => {
    // TODO: Validate parameters against JSON schema attached to the workflow template before
    // sending the mutation
    console.log("Submit job");
    const parameters: Record<string, number | string | boolean> = {
      scanId: scanIds[0],
      ...templateParameters,
      ...resourceParameters,
    };
    if (template!.includes("httomo")) {
      parameters["input"] = rawDataFilepath;

      const date = new Date();
      const httomoOutdirName = `${date.getDate()}-${date.getMonth()}-${date.getFullYear()}_${date.getHours()}-${date.getMinutes()}-${date.getSeconds()}_output`;
      parameters["httomo-outdir-name"] = httomoOutdirName;
    }
    mutation({
      variables: {
        name: template!,
        parameters,
        visit: visit,
      },
      onCompleted: (resp) => {
        setNotification(
          <Alert severity="success" variant="outlined">
            Submitted workflow: {resp.submitWorkflowTemplate.name}
          </Alert>
        );
      },
      onError: (err) => {
        setNotification(
          <Alert severity="error" variant="outlined">
            Failed to submit workflow: {err.message}
          </Alert>
        );
      },
    });
    setNotification(
      <Alert severity="info" variant="outlined">
        Submitting workflow...
      </Alert>
    );
  };

  const parameterConfigurationComponent = template
    ? getParamConfigComponent(
        technique,
        template,
        setTemplateParameters,
        visitDirpath
      )
    : null;

  return (
    <>
      {template ? (
        <>
          <TemplateSelector
            templateList={templateList}
            template={template}
            setTemplate={setTemplate}
          />
          {parameterConfigurationComponent ?? (
            <p>No available component for {template} template</p>
          )}
          <ResourceForm
            key={`${template}-resource-form`}
            resourceDisplayList={resourceDisplayList[template]}
            setResourceParameters={setResourceParameters}
          />
          <Stack direction="row" spacing={1} alignItems="center">
            <Button
              disabled={
                !parameterConfigurationComponent ||
                (scanIds.length === 0 && beamline !== "i14")
              }
              variant="contained"
              color="primary"
              onClick={handleSubmitJob}
            >
              Submit job
            </Button>
            {scanIds.length === 0 && beamline !== "i14" && (
              <FormHelperText error={true}>Please select a scan</FormHelperText>
            )}
          </Stack>
        </>
      ) : (
        <Typography>No templates available</Typography>
      )}

      <Snackbar
        open={notification !== undefined}
        autoHideDuration={6000}
        onClose={() => setNotification(undefined)}
        children={notification}
      />
    </>
  );
};
