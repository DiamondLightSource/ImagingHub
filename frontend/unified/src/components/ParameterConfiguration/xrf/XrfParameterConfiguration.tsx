import TextField from "@mui/material/TextField";

import CheckboxField from "./../../../../../shared_components/CheckboxField";
import DirField from "./../../../../../shared_components/DirField";
import ElementSelect from "./../../../../../shared_components/ElementSelect";
import LayoutCard from "./../../../../../shared_components/LayoutCard";
import MultiEdgeField from "./../../../../../shared_components/MultiEdgeArray";
import MultiScanArray from "./../../../../../shared_components/MultiScanArray";
import NumberField from "./../../../../../shared_components/NumberField";
import OptionSelect from "./../../../../../shared_components/OptionSelect";
import Row from "./../../../../../shared_components/Row";
import Section from "./../../../../../shared_components/Section";
import { useFormData } from "./../../../../../shared_components/utils/utils";
import {
  alignmentSectionOptions,
  reconsMethodOptions,
} from "./../../../../../shared_components/data/xrf";

import { xrfDefaults } from "./../i14FormData/defaults";
import { xrfToSubmit } from "./../i14FormData/parametersToSubmit";

import type { TemplateComponentProps } from "./../../../types";

export const XrfParameterConfiguration = ({
  setParameters,
  visitDirpath,
}: TemplateComponentProps) => {
  const { field } = useFormData(xrfDefaults, xrfToSubmit(), setParameters);
  return (
    <LayoutCard>
      <Section title="Scans">
        <MultiScanArray {...field("scans")} />
      </Section>

      <Section title="Stacking">
        <Row>
          <CheckboxField
            label="Stack"
            desc="Set this option to False if the data has already been stacked, and provide the path to the stacked data."
            {...field("stacking")}
          />
          <DirField label="Path to stack" path="" {...field("pathToStack")} />
        </Row>
      </Section>

      <Section title="Alignment">
        <Row>
          <MultiEdgeField {...field("multiEdge")} />
          <ElementSelect
            title="Element to Align"
            info="Line group to be used for tracking"
            {...field("alignElement")}
          />
        </Row>
        <Row>
          <OptionSelect
            label="Section for alignment"
            options={alignmentSectionOptions}
            {...field("alignmentSection")}
          />
          <NumberField
            label="Band width for alignment"
            info="The width of a vertical band of lines in each projections to be used for the initial alignment."
            {...field("alignmentBand")}
          />
        </Row>
        <CheckboxField label="Normalise" {...field("normalise")} />
      </Section>

      <Section title="Reconstruction">
        <Row>
          <NumberField
            label="Centre of rotation"
            info="Optional value for centre of rotation for the tomographic reconstruction, using Vo centering method if not provided."
            {...field("cor")}
          />
          <OptionSelect
            label="Reconstruction method"
            options={reconsMethodOptions}
            {...field("reconsMethod")}
          />
        </Row>
      </Section>

      <DirField
        label="Output Folder"
        path={`${visitDirpath}processing/workflows/`}
        {...field("outputFolder")}
      />
    </LayoutCard>
  );
};
