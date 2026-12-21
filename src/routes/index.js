import { Router } from "express";
import authRoutes from "../features/auth/auth.route.js";
import branchRoutes from "../features/branches/branch.route.js";
import staffRoutes from "../features/staff/staff.route.js";
import customerRoutes from "../features/customers/customer.route.js";
import policyRoutes from "../features/policies/policy.route.js";
import renewalRoutes from "../features/renewals/renewal.route.js";
import insurerRoutes from "../features/insurers/insurer.route.js";
import bijuWorkRoutes from "../features/biju-works/biju-work.route.js";
import accountingRoutes, {
  accountingReportRoutes,
} from "../features/accounting/accounting.route.js";
import devRoutes from "../features/dev/dev.route.js";

const router = Router();

router.use("/auth", authRoutes);
router.use("/branches", branchRoutes);
router.use("/staff", staffRoutes);
router.use("/customers", customerRoutes);
router.use("/policies", policyRoutes);
router.use("/renewals", renewalRoutes);
router.use("/insurers", insurerRoutes);
router.use("/biju-works", bijuWorkRoutes);
router.use("/accounts", accountingRoutes.accounts);
router.use("/expenses", accountingRoutes.expenses);
router.use("/daily-closings", accountingRoutes.closings);
router.use("/reports", accountingReportRoutes);
router.use("/dev", devRoutes);

export default router;
