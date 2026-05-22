import { AlertTriangle, CheckCircle2, FolderKanban, ListTodo } from "lucide-react";
import { useEffect, useState } from "react";
import api from "../api/client.js";
import Badge from "../components/Badge.jsx";
import ErrorAlert from "../components/ErrorAlert.jsx";
import Loading from "../components/Loading.jsx";
import StatCard from "../components/StatCard.jsx";

const Dashboard = () => {
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const { data } = await api.get("/dashboard");
        setDashboard(data);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-950">Dashboard</h1>
        <p className="mt-1 text-sm text-slate-500">Your current project and task summary</p>
      </div>

      <ErrorAlert message={error} />

      {dashboard && (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard label="Projects" value={dashboard.projectCount} icon={FolderKanban} tone="sky" />
            <StatCard label="Total Tasks" value={dashboard.totalTasks} icon={ListTodo} />
            <StatCard
              label="Done"
              value={dashboard.tasksByStatus?.Done || 0}
              icon={CheckCircle2}
              tone="emerald"
            />
            <StatCard
              label="Overdue"
              value={dashboard.overdueTasks?.length || 0}
              icon={AlertTriangle}
              tone="rose"
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <section className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-950">Tasks By Status</h2>
              <div className="mt-4 space-y-3">
                {Object.entries(dashboard.tasksByStatus || {}).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2">
                    <Badge>{status}</Badge>
                    <span className="font-semibold text-slate-900">{count}</span>
                  </div>
                ))}
              </div>
            </section>

            <section className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-950">Tasks Per User</h2>
              <div className="mt-4 space-y-3">
                {dashboard.tasksPerUser?.length ? (
                  dashboard.tasksPerUser.map((item) => (
                    <div key={item.userId} className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2">
                      <span className="text-sm font-medium text-slate-700">{item.name}</span>
                      <span className="font-semibold text-slate-900">{item.total}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500">No task assignments yet.</p>
                )}
              </div>
            </section>
          </div>

          <section className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-950">Overdue Tasks</h2>
            <div className="mt-4 overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200 text-sm">
                <thead>
                  <tr className="text-left text-slate-500">
                    <th className="py-2 pr-4 font-semibold">Task</th>
                    <th className="py-2 pr-4 font-semibold">Project</th>
                    <th className="py-2 pr-4 font-semibold">Assigned</th>
                    <th className="py-2 pr-4 font-semibold">Status</th>
                    <th className="py-2 font-semibold">Due</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {dashboard.overdueTasks?.length ? (
                    dashboard.overdueTasks.map((task) => (
                      <tr key={task._id}>
                        <td className="py-3 pr-4 font-medium text-slate-900">{task.title}</td>
                        <td className="py-3 pr-4 text-slate-600">{task.project?.name}</td>
                        <td className="py-3 pr-4 text-slate-600">{task.assignedTo?.name}</td>
                        <td className="py-3 pr-4"><Badge>{task.status}</Badge></td>
                        <td className="py-3 text-slate-600">{new Date(task.dueDate).toLocaleDateString()}</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="py-6 text-center text-slate-500">
                        No overdue tasks.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default Dashboard;
