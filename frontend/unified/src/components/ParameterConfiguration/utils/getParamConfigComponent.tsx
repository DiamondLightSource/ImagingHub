import { ReactElement, Suspense } from "react";
import { Technique } from "../../../types";
import { DpcParameterConfiguration } from "../dpc/DpcParameterConfiguration";
import { MibParameterConfiguration } from "../mib/MibParameterConfiguration";
import { MibCompleteParameterConfiguration } from "../mib/MibCompleteParameterConfiguration.tsx";
import { VirtualImageConfiguration } from "../mib/VirtualImageParameterConfiguration";
import { AzimuthalVarianceConfiguration } from "../nbed/AzimuthalVarianceConfiguration";
import PtypyI08ParameterConfiguration from "../ptypy/PtypyI08ParameterConfiguration";
import PtypyP99ParameterConfiguration from "../ptypy/PtypyP99ParameterConfiguration";
import { PtyrexParameterConfiguration } from "../ptyrex/PtyrexParameterConfiguration";
import { PtyrexEditParameterConfiguration } from "../ptyrex/PtyrexEditParameterConfiguration.tsx";
import { LoaderProvider } from "../../../../../tomography/src/contexts/LoaderContext";
import { CorSweepParameterConfiguration } from "../tomo/TomoParameterConfiguration";
import { Fbp180ParameterConfiguration } from "../tomo/Fbp180ParameterConfiguration";
import { SparseXanesParameterConfiguration } from "../xanes/SparseXanesParameterConfiguration";
import { SyntheticDataParameterConfiguration } from "../tomo/SyntheticDataParameterConfiguration";
import { XanesAutoprocessingParameterConfiguration } from "../xanes/XanesAutoprocessingParameterConfiguration";
import { XanesPointParameterConfiguration } from "../xanes/XanesPointParameterConfiguration";
import { XrfParameterConfiguration } from "../xrf/XrfParameterConfiguration";
import { Xrd1dParameterConfiguration } from "../xrd/Xrd1dParameterConfiguration";
import { Xrd2dParameterConfiguration } from "../xrd/Xrd2dParameterConfiguration";
import { I12ParameterConfiguration } from "../tomo/I12ParameterConfiguration";
import { I13ParameterConfiguration } from "../tomo/i13/I13ParameterConfiguration";
import { K11ParameterConfiguration } from "../tomo/K11ParameterConfiguration.tsx";

type TemplateComponentMapping = {
  [technique in Technique]: {
    [template: string]: ReactElement;
  };
};

export const getParamConfigComponent = (
  technique: Technique,
  template: string,
  setTemplateParameters: (_: object) => void,
  visitDirPath: string
) => {
  const TEMPLATE_TO_COMPONENT_MAPPING: TemplateComponentMapping = {
    [Technique.Dpc]: {
      "dpc-batch": (
        <DpcParameterConfiguration
          setParameters={setTemplateParameters}
          visitDirpath={visitDirPath}
        />
      ),
    },
    [Technique.Nbed]: {
      "nbed-azimuthal-variance": (
        <AzimuthalVarianceConfiguration setParameters={setTemplateParameters} />
      ),
    },
    [Technique.E02]: {
      "e02-virtual-image-sample": (
        <VirtualImageConfiguration setParameters={setTemplateParameters} />
      ),
    },
    [Technique.Mib]: {
      "mib-sample": (
        <MibParameterConfiguration setParameters={setTemplateParameters} />
      ),
      "mib-visit": (
        <MibCompleteParameterConfiguration
          setParameters={setTemplateParameters}
        />
      ),
    },
    [Technique.Ptypy]: {
      "ptypy-i08-1-nexus": (
        <Suspense fallback={<p>Fetching workflow template...</p>}>
          <PtypyI08ParameterConfiguration
            setParameters={setTemplateParameters}
          />
        </Suspense>
      ),
      "ptypy-p99-nexus": (
        <Suspense fallback={<p>Fetching workflow template...</p>}>
          <PtypyP99ParameterConfiguration
            setParameters={setTemplateParameters}
          />
        </Suspense>
      ),
    },
    [Technique.Ptyrex]: {
      "ptyrex-submission": (
        <Suspense fallback={<p>Fetching workflow template...</p>}>
          <PtyrexParameterConfiguration
            setParameters={setTemplateParameters}
            visitDirpath={visitDirPath}
          />
        </Suspense>
      ),
      "ptyrex-edit-submission": (
        <Suspense fallback={<p>Fetching workflow template...</p>}>
          <PtyrexEditParameterConfiguration
            setParameters={setTemplateParameters}
            visitDirpath={visitDirPath}
          />
        </Suspense>
      ),
    },
    [Technique.Httomo]: {
      "httomo-cor-sweep": (
        <LoaderProvider>
          <CorSweepParameterConfiguration
            setParameters={setTemplateParameters}
            visitDirpath={visitDirPath}
          />
        </LoaderProvider>
      ),
      "httomo-fbp-180": (
        <LoaderProvider>
          <Fbp180ParameterConfiguration
            setParameters={setTemplateParameters}
            visitDirpath={visitDirPath}
          />
        </LoaderProvider>
      ),
      "httomo-workshop": (
        <LoaderProvider>
          <SyntheticDataParameterConfiguration
            setParameters={setTemplateParameters}
            visitDirpath={visitDirPath}
          />
        </LoaderProvider>
      ),
      "httomo-k11": (
        <LoaderProvider>
          <K11ParameterConfiguration
            setParameters={setTemplateParameters}
            visitDirpath={visitDirPath}
          />
        </LoaderProvider>
      ),
      "httomo-i12": (
        <LoaderProvider>
          <I12ParameterConfiguration
            setParameters={setTemplateParameters}
            visitDirpath={visitDirPath}
          />
        </LoaderProvider>
      ),
      "httomo-i13": (
        <I13ParameterConfiguration
          setParameters={setTemplateParameters}
          visitDirpath={visitDirPath}
        />
      ),
    },
    [Technique.Xanes]: {
      xanes: (
        <XanesAutoprocessingParameterConfiguration
          setParameters={setTemplateParameters}
          visitDirpath={visitDirPath}
        />
      ),
      "xanes-sparse": (
        <SparseXanesParameterConfiguration
          setParameters={setTemplateParameters}
          visitDirpath={visitDirPath}
        />
      ),
      "xanes-point": (
        <XanesPointParameterConfiguration
          setParameters={setTemplateParameters}
          visitDirpath={visitDirPath}
        />
      ),
    },
    [Technique.Xrd]: {
      "xrd1d-batch": (
        <Xrd1dParameterConfiguration
          setParameters={setTemplateParameters}
          visitDirpath={visitDirPath}
        />
      ),
      "xrd2d-batch": (
        <Xrd2dParameterConfiguration
          setParameters={setTemplateParameters}
          visitDirpath={visitDirPath}
        />
      ),
    },
    [Technique.Xrf]: {
      "xrf-tomography": (
        <XrfParameterConfiguration
          setParameters={setTemplateParameters}
          visitDirpath={visitDirPath}
        />
      ),
    },
  };

  return TEMPLATE_TO_COMPONENT_MAPPING[technique][template];
};
