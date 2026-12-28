"use client";

import { RestaurantFields } from "@/components/owner/restaurant-fields";
import { ServerForm } from "@/components/ui/server-form";
import { applyAsRestaurant, applyAsRider } from "@/server/actions";
import { RiderFields } from "./rider-fields";

export const RiderApplication = () => <ServerForm action={applyAsRider} submit="Apply as a rider" success="Application sent"><RiderFields /></ServerForm>;
export const RestaurantApplication = () => <ServerForm action={applyAsRestaurant} submit="Send application" success="Application sent"><RestaurantFields /></ServerForm>;
