import DirField from "./../../../../../shared_components/DirField";
import LayoutCard from "./../../../../../shared_components/LayoutCard";
import MultiScanArray from "./../../../../../shared_components/MultiScanArray";
import { useFormData } from "./../../../../../shared_components/utils/utils";

import { baseDefaults } from "./../i14FormData/defaults";
import { baseToSubmit } from "./../i14FormData/parametersToSubmit";

import type { TemplateComponentProps } from "./../../../types";

export const DpcParameterConfiguration = ({
  setParameters,
  visitDirpath,
}: TemplateComponentProps) => {
  const { field } = useFormData(
    baseDefaults,
    baseToSubmit(visitDirpath),
    setParameters
  );
  return (
    <LayoutCard>
      <MultiScanArray {...field("scans")} />
      <DirField
        label="Output folder"
        path={`${visitDirpath}`}
        {...field("outputFolder")}
      />
    </LayoutCard>
  );
};
