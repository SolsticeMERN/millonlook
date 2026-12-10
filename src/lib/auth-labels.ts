import { StaffRole } from "@/lib/db";

export const ROLE_LABELS: Record<StaffRole, string> = {
  owner: "Owner (Full Access)",
  manager: "Operations Manager",
  order_courier: "Order & Courier Staff",
  inventory: "Inventory & Product Staff",
};
