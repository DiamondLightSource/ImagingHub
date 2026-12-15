import DirField from "./../../../../../shared_components/DirField";
import ElementSelect from "./../../../../../shared_components/ElementSelect";
import LayoutCard from "./../../../../../shared_components/LayoutCard";
import MultiScanArray from "./../../../../../shared_components/MultiScanArray";
import { useFormData } from "./../../../../../shared_components/utils/utils";

import { sparseXanesDefaults } from "./../i14FormData/defaults";
import { sparseXanesToSubmit } from "./../i14FormData/parametersToSubmit";

import type { TemplateComponentProps } from "./../../../types";

export const SparseXanesParameterConfiguration = ({
  setParameters,
  visitDirpath,
}: TemplateComponentProps) => {
  const { field } = useFormData(
    sparseXanesDefaults,
    sparseXanesToSubmit(visitDirpath),
    setParameters
  );
  return (
    <LayoutCard>
      <MultiScanArray {...field("scans")} />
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
