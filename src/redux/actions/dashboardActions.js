import * as dashboardService from "../../services/dashboardService.js";
import { createFetchThunk } from "../createAppThunk.js";

export const fetchDashboard = createFetchThunk("dashboard/fetch", (_arg, options) => dashboardService.getDashboard(options));
