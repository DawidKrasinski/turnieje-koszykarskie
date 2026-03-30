import { usePlatformScope } from "@arcote.tech/platform";
import { context } from "./context";

export const useUserScope = () => usePlatformScope(context, "user");
