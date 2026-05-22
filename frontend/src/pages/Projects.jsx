import { Plus, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/client.js";
import ErrorAlert from "../components/ErrorAlert.jsx";
import Loading from "../components/Loading.jsx";

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [formData, setFormData] = useState({ name: "", description: "" });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const fetchProjects = async () => {
    try {
      const { data } = await api.get("/projects");
      setProjects(data.projects || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load projects");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      await api.post("/projects", formData);
      setFormData({ name: "", description: "" });
      await fetchProjects();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create project");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Loading />;
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_1fr]">
      <section className="rounded-md border border-slate-200 bg-white p-5 shadow-sm">
        <h1 className="text-xl font-bold text-slate-950">Create Project</h1>
        <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
          <ErrorAlert message={error} />
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Name</span>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
              required
            />
          </label>
          <label className="block">
            <span className="text-sm font-medium text-slate-700">Description</span>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              className="mt-1 w-full resize-none rounded-md border border-slate-300 px-3 py-2 outline-none focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-emerald-600 px-4 py-2 font-semibold text-white hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            {saving ? "Creating..." : "Create"}
          </button>
        </form>
      </section>

      <section>
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-slate-950">Projects</h2>
          <p className="mt-1 text-sm text-slate-500">Projects you created or joined</p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {projects.length ? (
            projects.map((project) => (
              <Link
                key={project._id}
                to={`/projects/${project._id}`}
                className="rounded-md border border-slate-200 bg-white p-5 shadow-sm transition hover:border-emerald-300 hover:shadow"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-slate-950">{project.name}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                      {project.description || "No description"}
                    </p>
                  </div>
                  <div className="rounded-md bg-sky-50 p-2 text-sky-700">
                    <Users className="h-4 w-4" />
                  </div>
                </div>
                <div className="mt-5 flex items-center justify-between text-sm text-slate-500">
                  <span>Admin: {project.admin?.name}</span>
                  <span>{project.members?.length || 0} members</span>
                </div>
              </Link>
            ))
          ) : (
            <div className="rounded-md border border-dashed border-slate-300 bg-white p-8 text-center text-sm text-slate-500 md:col-span-2">
              No projects yet.
            </div>
          )}
        </div>
      </section>
    </div>
  );
};

export default Projects;
