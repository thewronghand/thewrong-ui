import { useEffect, useState } from "react";

import { loadExamples, type Example } from "./examples";

/** 예제를 불러온다. 다 받기 전에는 undefined다. */
export function useExamples(name: string): Example[] | undefined {
  const [loaded, setLoaded] = useState<{ name: string; examples: Example[] }>();
  useEffect(() => {
    let isCurrent = true;
    void loadExamples(name).then((examples) => isCurrent && setLoaded({ name, examples }));
    return () => {
      isCurrent = false;
    };
  }, [name]);
  return loaded?.name === name ? loaded.examples : undefined;
}
