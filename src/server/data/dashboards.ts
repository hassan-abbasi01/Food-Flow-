import "server-only";
import { adminDashboard, ownerDashboard, riderDashboard } from "@/mocks/dashboards";

export async function getOwnerDashboard() {
  return ownerDashboard;
}

export async function getRiderDashboard() {
  return riderDashboard;
}

export async function getAdminDashboard() {
  return adminDashboard;
}
