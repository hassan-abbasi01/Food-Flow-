import { customer, rider, shop } from "./helpers";

/** People who must never see someone else's order. */
export const getUnauthorisedOrder = async () => [(await customer()).actor, (await rider()).actor, (await shop()).owner];
