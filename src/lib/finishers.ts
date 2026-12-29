import { queryOptions } from "@tanstack/react-query";

import { getFinishers } from "./finishers.functions";

export const finishersQueryOptions = queryOptions({
  queryKey: ["finishers"],
  queryFn: () => getFinishers(),
  refetchInterval: 30_000,
});
