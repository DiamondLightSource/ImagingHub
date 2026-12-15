import CheckboxField from "./../../../../../shared_components/CheckboxField";
import DirField from "./../../../../../shared_components/DirField";
import ElementSelect from "./../../../../../shared_components/ElementSelect";
import LayoutCard from "./../../../../../shared_components/LayoutCard";
import MultiScanArray from "./../../../../../shared_components/MultiScanArray";
import NumberField from "./../../../../../shared_components/NumberField";
import OptionToggle from "./../../../../../shared_components/OptionToggle";
import Section from "./../../../../../shared_components/Section";
import Row from "./../../../../../shared_components/Row";
import { useFormData } from "./../../../../../shared_components/utils/utils";
import {
  bruteOptions,
  methodOptions,
} from "./../../../../../shared_components/data/xanes";

import { xanesDefaults } from "./../i14FormData/defaults";
import { xanesToSubmit } from "./../i14FormData/parametersToSubmit";

import type { TemplateComponentProps } from "./../../../types";

export const XanesAutoprocessingParameterConfiguration = ({
  setParameters,
  visitDirpath,
}: TemplateComponentProps) => {
  const { data, field } = useFormData(
    xanesDefaults,
    xanesToSubmit(visitDirpath),
    setParameters
  );
  return (
    <LayoutCard>
      <MultiScanArray {...field("scans")} />
      <Section title="Alignment">
        <Row>
          <ElementSelect
            title="Edge Element"
            info="Line group to be aligned"
            {...field("edgeElement")}
          />
          <ElementSelect
            title="Element to Align"
            info="Line group to be used for tracking"
            {...field("alignElement")}
          />
        </Row>
      </Section>
      <CheckboxField label="Normalise" {...field("normalise")} />
      <OptionToggle
        label="Method"
        desc="The method to use for alignment"
        options={methodOptions}
        {...field("method")}
      />
      {data.method === "mutual" && (
        <Section title="Method Parameters">
          <OptionToggle options={bruteOptions} {...field("brute")} />
          {data.method === "mutual" && data.brute && (
            <NumberField
              label="Maximum fractional shift"
              info="This number is used to define the maximum shift that could be applied to an axis, as a fraction of the size of the axis. Setting it to a higher number results in longer duration of alignment."
              inProps={{ min: 0, max: 1, step: 0.1 }}
              {...field("max_fractional_shift")}
            />
          )}
        </Section>
      )}
      <DirField
        label="Output folder"
        path={`${visitDirpath}`}
        {...field("outputFolder")}
      />
    </LayoutCard>
  );
};
