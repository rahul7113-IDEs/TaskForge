import { ArrowLeft, Check, Pencil, Plus, Trash2, UserMinus, UserPlus, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import api from "../api/client.js";
import Badge from "../components/Badge.jsx";
import ErrorAlert from "../components/ErrorAlert.jsx";
import Loading from "../components/Loading.jsx";
import StatCard from "../components/StatCard.jsx";
import { useAuth } from "../context/AuthContext.jsx";

const statusOptions = ["To Do", "In Progress", "Done"];
const priorityOptions = ["Low", "Medium", "High"];

const todayInputValue = () => new Date().toISOString().slice(0, 10);

const toDateInputValue = (date) => {
  return new Date(date).toISOString().slice(0, 10);
};

const ProjectDetails = () => {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [project, setProject] = useState(null);
  const [dashboard, setDashboard] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [projectForm, setProjectForm] = useState({ name: "", description: "" });
  const [taskForm, setTaskForm] = useState({
    title: "",
    description: "",
    dueDate: todayInputValue(),
    priority: "Medium",
    status: "To Do",
    assignedTo: "",
  });
  const [editingTaskId, setEditingTaskId] = useState("");
  const [editTaskForm, setEditTaskForm] = useState({
    title: "",
    description: "",
    dueDate: "",
    priority: "Medium",
    status: "To Do",
    assignedTo: "",
  });
  const [memberEmail, setMemberEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [savingProject, setSavingProject] = useState(false);
  const [savingTask, setSavingTask] = useState(false);
  const [savingMember, setSavingMember] = useState(false);
  const [error, setError] = useState("");

  const isAdmin = useMemo(() => {
    return project?.admin?._id === user?.id;
  }, [project, user]);

  const fetchProjectData = async () => {
    try {
      const [projectResponse, taskResponse, dashboardResponse] = await Promise.all([
        api.get(`/projects/${projectId}`),
        api.get(`/projects/${projectId}/tasks`),
        api.get(`/projects/${projectId}/dashboard`),
      ]);

      setProject(projectResponse.data.project);
      setProjectForm({
        name: projectResponse.data.project.name,
        description: projectResponse.data.project.description || "",
      });
      setTasks(taskResponse.data.tasks || []);
      setDashboard(dashboardResponse.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load project");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjectData();
  }, [projectId]);

  const handleTaskChange = (event) => {
    setTaskForm({ ...taskForm, [event.target.name]: event.target.value });
  };

  const handleProjectChange = (event) => {
    setProjectForm({ ...projectForm, [event.target.name]: event.target.value });
  };

  const handleUpdateProject = async (event) => {
    event.preventDefault();
    setSavingProject(true);
    setError("");

    try {
      await api.put(`/projects/${projectId}`, projectForm);
      await fetchProjectData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update project");
    } finally {
      setSavingProject(false);
    }
  };

  const handleDeleteProject = async () => {
    setError("");

    try {
      await api.delete(`/projects/${projectId}`);
      navigate("/projects");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete project");
    }
  };

  const handleCreateTask = async (event) => {
    event.preventDefault();
    setSavingTask(true);
    setError("");

    try {
      const assignedTo = taskForm.assignedTo || project.members?.[0]?._id;
      await api.post(`/projects/${projectId}/tasks`, { ...taskForm, assignedTo });
      setTaskForm({
        title: "",
        description: "",
        dueDate: todayInputValue(),
        priority: "Medium",
        status: "To Do",
        assignedTo: "",
      });
      await fetchProjectData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create task");
    } finally {
      setSavingTask(false);
    }
  };

  const handleAddMember = async (event) => {
    event.preventDefault();
    setSavingMember(true);
    setError("");

    try {
      await api.post(`/projects/${projectId}/members`, { email: memberEmail });
      setMemberEmail("");
      await fetchProjectData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to add member");
    } finally {
      setSavingMember(false);
    }
  };

  const handleRemoveMember = async (memberId) => {
    setError("");

    try {
      await api.delete(`/projects/${projectId}/members/${memberId}`);
      await fetchProjectData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to remove member");
    }
  };

  const handleStatusChange = async (taskId, status) => {
    setError("");

    try {
      await api.patch(`/tasks/${taskId}/status`, { status });
      await fetchProjectData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update status");
    }
  };

  const startEditingTask = (task) => {
    setEditingTaskId(task._id);
    setEditTaskForm({
      title: task.title,
      description: task.description || "",
      dueDate: toDateInputValue(task.dueDate),
      priority: task.priority,
      status: task.status,
      assignedTo: task.assignedTo?._id || "",
    });
  };

  const handleEditTaskChange = (event) => {
    setEditTaskForm({ ...editTaskForm, [event.target.name]: event.target.value });
  };

  const handleUpdateTask = async (taskId) => {
    setError("");

    try {
      await api.put(`/tasks/${taskId}`, editTaskForm);
      setEditingTaskId("");
      await fetchProjectData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update task");
    }
  };

  const handleDeleteTask = async (taskId) => {
    setError("");

    try {
      await api.delete(`/tasks/${taskId}`);
      await fetchProjectData();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to delete task");
    }
  };

  if (loading) {
    return <Loading />;
  }

  if (!project) {
    return <ErrorAlert message={error || "Project not found"} />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <Link to="/projects" className="inline-flex items-center gap-2 text-sm font-semibold text-emerald-700">
            <ArrowLeft className="h-4 w-4" />
            Projects
          </Link>
          <h1 className="mt-3 text-2xl font-bold text-slate-950">{project.name}</h1>
          <p className="mt-1 max-w-3xl text-sm text-slate-500">{project.description || "No description"}</p>
        </div>
        <Badge>{isAdmin ? "Admin" : "Member"}</Badge>
      </div>

      <ErrorAlert message={error} />

      {dashboard && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Total Tasks" value={dashboard.totalTasks} />
          <StatCard label="To Do" value={dashboard.tasksByStatus?.["To Do"] || 0} tone="sky" />
          <StatCard label="In Progress" value={dashboard.tasksByStatus?.["In Progress"] || 0} tone="amber" />
          <StatCard label="Overdue" value={dashboard.overdueTasks?.length || 0} tone="rose" />
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
        <aside className="space-y-6">
          {isAdmin && (
            <section className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-950">Project Settings</h2>
              <form className="mt-4 space-y-4" onSubmit={handleUpdateProject}>
                <input
                  type="text"
                  name="name"
                  value={projectForm.name}
                  onChange={handleProjectChange}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  required
                />
                <textarea
                  name="description"
                  value={projectForm.description}
                  onChange={handleProjectChange}
                  rows="3"
                  className="w-full resize-none rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
                <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
                  <button
                    type="submit"
                    disabled={savingProject}
                    className="inline-flex items-center justify-center gap-2 rounded-md bg-slate-900 px-4 py-2 font-semibold text-white hover:bg-slate-800"
                  >
                    <Check className="h-4 w-4" />
                    {savingProject ? "Saving..." : "Save"}
                  </button>
                  <button
                    type="button"
                    onClick={handleDeleteProject}
                    className="inline-flex items-center justify-center gap-2 rounded-md border border-rose-200 px-4 py-2 font-semibold text-rose-700 hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>
                </div>
              </form>
            </section>
          )}

          {isAdmin && (
            <section className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-950">Create Task</h2>
              <form className="mt-4 space-y-4" onSubmit={handleCreateTask}>
                <input
                  type="text"
                  name="title"
                  value={taskForm.title}
                  onChange={handleTaskChange}
                  placeholder="Task title"
                  className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  required
                />
                <textarea
                  name="description"
                  value={taskForm.description}
                  onChange={handleTaskChange}
                  placeholder="Description"
                  rows="3"
                  className="w-full resize-none rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                />
                <input
                  type="date"
                  name="dueDate"
                  value={taskForm.dueDate}
                  onChange={handleTaskChange}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  required
                />
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
                  <select
                    name="priority"
                    value={taskForm.priority}
                    onChange={handleTaskChange}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  >
                    {priorityOptions.map((priority) => (
                      <option key={priority} value={priority}>
                        {priority}
                      </option>
                    ))}
                  </select>
                  <select
                    name="status"
                    value={taskForm.status}
                    onChange={handleTaskChange}
                    className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  >
                    {statusOptions.map((status) => (
                      <option key={status} value={status}>
                        {status}
                      </option>
                    ))}
                  </select>
                </div>
                <select
                  name="assignedTo"
                  value={taskForm.assignedTo}
                  onChange={handleTaskChange}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                >
                  <option value="">Assign to member</option>
                  {project.members?.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.name}
                    </option>
                  ))}
                </select>
                <button
                  type="submit"
                  disabled={savingTask}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700"
                >
                  <Plus className="h-4 w-4" />
                  {savingTask ? "Creating..." : "Create"}
                </button>
              </form>
            </section>
          )}

          {isAdmin && (
            <section className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-lg font-semibold text-slate-950">Add Member</h2>
              <form className="mt-4 flex gap-2" onSubmit={handleAddMember}>
                <input
                  type="email"
                  value={memberEmail}
                  onChange={(event) => setMemberEmail(event.target.value)}
                  placeholder="user@example.com"
                  className="min-w-0 flex-1 rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
                  required
                />
                <button
                  type="submit"
                  disabled={savingMember}
                  title="Add member"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-md bg-sky-600 text-white hover:bg-sky-700"
                >
                  <UserPlus className="h-4 w-4" />
                </button>
              </form>
            </section>
          )}

          <section className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold text-slate-950">Members</h2>
            <div className="mt-4 space-y-3">
              {project.members?.map((member) => (
                <div key={member._id} className="flex items-center justify-between gap-3 rounded-md bg-slate-50 px-3 py-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-slate-900">{member.name}</p>
                    <p className="truncate text-xs text-slate-500">{member.email}</p>
                  </div>
                  {isAdmin && member._id !== project.admin?._id && (
                    <button
                      type="button"
                      onClick={() => handleRemoveMember(member._id)}
                      title="Remove member"
                      className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-rose-200 text-rose-600 hover:bg-rose-50"
                    >
                      <UserMinus className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>
        </aside>

        <section className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-950">Tasks</h2>
          <div className="mt-4 overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead>
                <tr className="text-left text-slate-500">
                  <th className="py-2 pr-4 font-semibold">Title</th>
                  <th className="py-2 pr-4 font-semibold">Assigned</th>
                  <th className="py-2 pr-4 font-semibold">Priority</th>
                  <th className="py-2 pr-4 font-semibold">Status</th>
                  <th className="py-2 pr-4 font-semibold">Due</th>
                  {isAdmin && <th className="py-2 font-semibold">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {tasks.length ? (
                  tasks.map((task) => (
                    <tr key={task._id} className="align-top">
                      <td className="py-3 pr-4">
                        {editingTaskId === task._id ? (
                          <div className="space-y-2">
                            <input
                              type="text"
                              name="title"
                              value={editTaskForm.title}
                              onChange={handleEditTaskChange}
                              className="w-full rounded-md border border-slate-300 px-2 py-1 outline-none focus:border-emerald-600"
                              required
                            />
                            <textarea
                              name="description"
                              value={editTaskForm.description}
                              onChange={handleEditTaskChange}
                              rows="2"
                              className="w-full resize-none rounded-md border border-slate-300 px-2 py-1 outline-none focus:border-emerald-600"
                            />
                          </div>
                        ) : (
                          <>
                            <p className="font-semibold text-slate-900">{task.title}</p>
                            <p className="mt-1 max-w-xs text-xs text-slate-500">{task.description}</p>
                          </>
                        )}
                      </td>
                      <td className="py-3 pr-4 text-slate-600">
                        {editingTaskId === task._id ? (
                          <select
                            name="assignedTo"
                            value={editTaskForm.assignedTo}
                            onChange={handleEditTaskChange}
                            className="rounded-md border border-slate-300 px-2 py-1 text-sm outline-none focus:border-emerald-600"
                          >
                            {project.members?.map((member) => (
                              <option key={member._id} value={member._id}>
                                {member.name}
                              </option>
                            ))}
                          </select>
                        ) : (
                          task.assignedTo?.name
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        {editingTaskId === task._id ? (
                          <select
                            name="priority"
                            value={editTaskForm.priority}
                            onChange={handleEditTaskChange}
                            className="rounded-md border border-slate-300 px-2 py-1 text-sm outline-none focus:border-emerald-600"
                          >
                            {priorityOptions.map((priority) => (
                              <option key={priority} value={priority}>
                                {priority}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <Badge>{task.priority}</Badge>
                        )}
                      </td>
                      <td className="py-3 pr-4">
                        <select
                          name={editingTaskId === task._id ? "status" : undefined}
                          value={editingTaskId === task._id ? editTaskForm.status : task.status}
                          onChange={(event) =>
                            editingTaskId === task._id
                              ? handleEditTaskChange(event)
                              : handleStatusChange(task._id, event.target.value)
                          }
                          className="rounded-md border border-slate-300 px-2 py-1 text-sm outline-none focus:border-emerald-600"
                        >
                          {statusOptions.map((status) => (
                            <option key={status} value={status}>
                              {status}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-3 pr-4 text-slate-600">
                        {editingTaskId === task._id ? (
                          <input
                            type="date"
                            name="dueDate"
                            value={editTaskForm.dueDate}
                            onChange={handleEditTaskChange}
                            className="rounded-md border border-slate-300 px-2 py-1 text-sm outline-none focus:border-emerald-600"
                            required
                          />
                        ) : (
                          new Date(task.dueDate).toLocaleDateString()
                        )}
                      </td>
                      {isAdmin && (
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            {editingTaskId === task._id ? (
                              <>
                                <button
                                  type="button"
                                  onClick={() => handleUpdateTask(task._id)}
                                  title="Save task"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-emerald-200 text-emerald-700 hover:bg-emerald-50"
                                >
                                  <Check className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingTaskId("")}
                                  title="Cancel edit"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50"
                                >
                                  <X className="h-4 w-4" />
                                </button>
                              </>
                            ) : (
                              <>
                                <button
                                  type="button"
                                  onClick={() => startEditingTask(task)}
                                  title="Edit task"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 text-slate-600 hover:bg-slate-50"
                                >
                                  <Pencil className="h-4 w-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteTask(task._id)}
                                  title="Delete task"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-rose-200 text-rose-600 hover:bg-rose-50"
                                >
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      )}
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={isAdmin ? 6 : 5} className="py-8 text-center text-slate-500">
                      No tasks yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ProjectDetails;
