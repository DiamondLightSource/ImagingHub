import { useEffect, useState } from "react";

export const useFormData = <FormIn extends object, ParametersIn>(
  initial: () => FormIn,
  toParameters: (data: FormIn) => ParametersIn,
  setParameters: (params: ParametersIn) => void
) => {
  const [data, setData] = useState<FormIn>(initial);

  const field = <K extends keyof FormIn>(key: K) => ({
    value: data[key],
    onChange: (value: FormIn[K]) =>
      setData((prev) => ({ ...prev, [key]: value })),
  });

  useEffect(() => {
    setParameters(toParameters(data));
  }, [data]);

  return { data, field };
};
