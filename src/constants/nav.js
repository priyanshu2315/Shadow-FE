import { CalendarClock, FileText, FlaskConical, History, Images, LayoutDashboard, Plug, Settings } from "lucide-react";
import { ROUTES } from "./routes.js";

export const NAV_GROUPS = [
  { title: "Overview", items: [{ to: ROUTES.DASHBOARD, label: "Dashboard", icon: LayoutDashboard }] },
  {
    title: "Meetings",
    items: [
      { to: ROUTES.SCHEDULES, label: "My Schedulers", icon: CalendarClock },
      { to: ROUTES.CALLS, label: "Meeting History", icon: History },
      { to: ROUTES.SUMMARIES, label: "AI Summaries", icon: FileText },
      { to: ROUTES.GALLERIES, label: "Photo Galleries", icon: Images },
    ],
  },
  {
    title: "Account",
    items: [
      { to: ROUTES.BRIDGE, label: "Bridge Integration", icon: Plug },
      { to: ROUTES.SETTINGS, label: "Settings", icon: Settings },
      { to: ROUTES.SIMULATION, label: "Simulation tools", icon: FlaskConical, simulationOnly: true },
    ],
  },
];
