const badgeStyles = {
  "To Do": "bg-slate-100 text-slate-700",
  "In Progress": "bg-sky-100 text-sky-700",
  Done: "bg-emerald-100 text-emerald-700",
  Low: "bg-slate-100 text-slate-700",
  Medium: "bg-amber-100 text-amber-700",
  High: "bg-rose-100 text-rose-700",
  Admin: "bg-emerald-100 text-emerald-700",
  Member: "bg-sky-100 text-sky-700",
};

const Badge = ({ children }) => {
  return (
    <span className={`inline-flex rounded-md px-2 py-1 text-xs font-semibold ${badgeStyles[children] || "bg-slate-100 text-slate-700"}`}>
      {children}
    </span>
  );
};

export default Badge;
