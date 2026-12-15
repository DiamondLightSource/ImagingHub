import DirField from "./../../../../../shared_components/DirField";
import ElementSelect from "./../../../../../shared_components/ElementSelect";
import LayoutCard from "./../../../../../shared_components/LayoutCard";
import NumberField from "./../../../../../shared_components/NumberField";
import { useFormData } from "./../../../../../shared_components/utils/utils";

import { xanesPointDefaults } from "./../i14FormData/defaults";
import { xanesPointToSubmit } from "./../i14FormData/parametersToSubmit";

import type { TemplateComponentProps } from "./../../../types";

export const XanesPointParameterConfiguration = ({
  setParameters,
  visitDirpath,
}: TemplateComponentProps) => {
  const { field } = useFormData(
    xanesPointDefaults,
    xanesPointToSubmit(visitDirpath),
    setParameters
  );
  return (
    <LayoutCard>
      <NumberField label="Scan Number" {...field("scanNumber")} />
      <ElementSelect
        title="Edge Element"
        info="Line group to be aligned"
        {...field("edgeElement")}
      />
      <DirField
        label="Output folder"
        path={`${visitDirpath}`}
        {...field("outputFolder")}
      />
    </LayoutCard>
  );
};
