import { NavLink } from "react-router-dom";
import { LayoutGrid, Users, BookOpen } from "lucide-react";
import "./Masthead.css";

const NAV_ITEMS = [
  { to: "/", label: "Overview", icon: LayoutGrid, num: "01" },
  { to: "/subscribers", label: "Subscribers", icon: Users, num: "02" },
  { to: "/magazines", label: "Titles", icon: BookOpen, num: "03" },
];

function todayIssueLine(): string {
  const now = new Date();
  const year = now.getFullYear();
  const startOfYear = new Date(year, 0, 1);
  const week = Math.ceil(((now.getTime() - startOfYear.getTime()) / 86400000 + startOfYear.getDay() + 1) / 7);
  return `VOL. IV, NO. ${week} -- ${now.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }).toUpperCase()}`;
}

export function Masthead() {
  return (
    <header className="masthead">
      <div className="masthead-top">
        <span className="masthead-issue">{todayIssueLine()}</span>
        <span className="masthead-issue masthead-issue-right">SUBSCRIPTION INTELLIGENCE DESK</span>
      </div>
      <div className="masthead-nameplate">
        <h1>LuxeRead</h1>
      </div>
      <nav className="masthead-nav">
        {NAV_ITEMS.map(({ to, label, icon: Icon, num }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            className={({ isActive }) => `masthead-nav-item${isActive ? " is-active" : ""}`}
          >
            <span className="masthead-nav-num">{num}</span>
            <Icon size={15} strokeWidth={1.75} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </header>
  );
}
