import { createBrowserRouter } from "react-router-dom";
import { FullPageLoader } from "../components/feedback/FullPageLoader.jsx";
import { AppShell } from "../components/layout/AppShell.jsx";
import { ROUTES } from "../constants/routes.js";
import { ProtectedRoute } from "./ProtectedRoute.jsx";
import { PublicRoute } from "./PublicRoute.jsx";
import { RouteError } from "./RouteError.jsx";

const page = (load) => async () => ({ Component: (await load()).default });

const SCHEDULES = { label: "My Schedulers", to: ROUTES.SCHEDULES };
const CALLS = { label: "Meeting History", to: ROUTES.CALLS };
const SUMMARIES = { label: "AI Summaries", to: ROUTES.SUMMARIES };
const crumbs = (...items) => ({ crumbs: items.map((item) => (typeof item === "string" ? { label: item } : item)) });

const authPages = [
  { path: "login", lazy: page(() => import("../pages/auth/LoginPage.jsx")) },
  { path: "register", lazy: page(() => import("../pages/auth/RegisterPage.jsx")) },
  { path: "forgot-password", lazy: page(() => import("../pages/auth/ForgotPasswordPage.jsx")) },
];

// Links from emails. They must work whether or not somebody is signed in.
const emailPages = [
  { path: "reset-password", lazy: page(() => import("../pages/auth/ResetPasswordPage.jsx")) },
  { path: "verify-email", lazy: page(() => import("../pages/auth/VerifyEmailPage.jsx")) },
];

const appPages = [
  { path: "dashboard", handle: crumbs("Dashboard"), lazy: page(() => import("../pages/dashboard/DashboardPage.jsx")) },
  { path: "schedules", handle: crumbs(SCHEDULES), lazy: page(() => import("../pages/schedules/ScheduleListPage.jsx")) },
  {
    path: "schedules/new",
    handle: crumbs(SCHEDULES, "Create Scheduler"),
    lazy: page(() => import("../pages/schedules/ScheduleCreatePage.jsx")),
  },
  {
    path: "schedules/:id",
    handle: crumbs(SCHEDULES, "Details"),
    lazy: page(() => import("../pages/schedules/ScheduleDetailPage.jsx")),
  },
  {
    path: "schedules/:id/edit",
    handle: crumbs(SCHEDULES, "Edit"),
    lazy: page(() => import("../pages/schedules/ScheduleEditPage.jsx")),
  },
  { path: "calls", handle: crumbs(CALLS), lazy: page(() => import("../pages/calls/CallHistoryPage.jsx")) },
  { path: "calls/:id", handle: crumbs(CALLS, "Call"), lazy: page(() => import("../pages/calls/CallDetailPage.jsx")) },
  { path: "summaries", handle: crumbs(SUMMARIES), lazy: page(() => import("../pages/summaries/SummaryListPage.jsx")) },
  {
    path: "summaries/:callId",
    handle: crumbs(SUMMARIES, "Summary"),
    lazy: page(() => import("../pages/summaries/SummaryDetailPage.jsx")),
  },
  {
    path: "galleries",
    handle: crumbs("Photo Galleries"),
    lazy: page(() => import("../pages/galleries/GalleriesPage.jsx")),
  },
  {
    path: "notifications",
    handle: crumbs("Notifications"),
    lazy: page(() => import("../pages/notifications/NotificationsPage.jsx")),
  },
  { path: "bridge", handle: crumbs("Bridge Integration"), lazy: page(() => import("../pages/bridge/BridgePage.jsx")) },
  { path: "settings", handle: crumbs("Settings"), lazy: page(() => import("../pages/settings/SettingsPage.jsx")) },
  {
    path: "simulation",
    handle: crumbs("Simulation tools"),
    lazy: page(() => import("../pages/simulation/SimulationPage.jsx")),
  },
  { path: "*", handle: crumbs("Not found"), lazy: page(() => import("../pages/NotFoundPage.jsx")) },
];

export const router = createBrowserRouter(
  [
    {
      errorElement: <RouteError />,
      // Shown while the file of the first page is loading.
      HydrateFallback: FullPageLoader,
      children: [
        { element: <PublicRoute />, children: authPages },
        ...emailPages,
        {
          element: <ProtectedRoute />,
          children: [
            { index: true, lazy: page(() => import("../pages/HomePage.jsx")) },
            { element: <AppShell />, children: appPages },
          ],
        },
      ],
    },
  ],
  {
    // The behaviour of version 7, so the console stays free of upgrade warnings.
    future: {
      v7_fetcherPersist: true,
      v7_normalizeFormMethod: true,
      v7_partialHydration: true,
      v7_relativeSplatPath: true,
      v7_skipActionErrorRevalidation: true,
    },
  },
);
