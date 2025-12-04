import { resetFakePolicyPeriod } from "../../../../lib/submissions-worker";
import type { MutationResolvers } from "./../../../../generated/types.generated";
export const reset: NonNullable<MutationResolvers["reset"]> = async (
	_parent,
	_arg,
	_ctx,
) => {
	try {
		resetFakePolicyPeriod();
		return true;
	} catch (error) {
		console.error(error);
		return false;
	}
};
