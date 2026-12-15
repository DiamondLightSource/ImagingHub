import DirField from "./../../../../../shared_components/DirField";
import LayoutCard from "./../../../../../shared_components/LayoutCard";
import MultiScanArray from "./../../../../../shared_components/MultiScanArray";
import { useFormData } from "./../../../../../shared_components/utils/utils";

import { xrdDefaults } from "./../i14FormData/defaults";
import { xrdToSubmit } from "./../i14FormData/parametersToSubmit";

import type { TemplateComponentProps } from "./../../../types";

export const Xrd2dParameterConfiguration = ({
  setParameters,
  visitDirpath,
}: TemplateComponentProps) => {
  const { field } = useFormData(
    xrdDefaults,
    xrdToSubmit(visitDirpath),
    setParameters
  );
  return (
    <LayoutCard>
      <MultiScanArray {...field("scans")} />
      <DirField
        label="Config folder"
        path={`${visitDirpath}`}
        {...field("xrdProcessConfigUpload")}
      />
      <DirField
        label="Output folder"
        path={`${visitDirpath}`}
        {...field("outputFolder")}
      />
    </LayoutCard>
  );
};
