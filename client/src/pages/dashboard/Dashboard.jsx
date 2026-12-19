
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FolderKanban,
  Plus,
  LogOut,
  RefreshCw,
  X,
  ArrowRight,
} from "lucide-react";

import { useAuth } from "../../context/useAuth";
import api from "../../services/api";
import "./Dashboard.css";

const Dashboard = () => {
  const { user, logout } = useAuth();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [formData, setFormData] = useState({
    name: "",
    projectKey: "",
    description: "",
  });

  const loadProjects = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/projects");
      const list = response.data?.data?.projects || [];

      setProjects(list);
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to load projects."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
  let cancelled = false;

  const fetchProjects = async () => {
    try {
      const response = await api.get("/projects");
      const list = response.data?.data?.projects || [];

      if (!cancelled) {
        setProjects(list);
      }
    } catch (err) {
      if (!cancelled) {
        setError(
          err.response?.data?.message || "Failed to load projects."
        );
      }
    } finally {
      if (!cancelled) {
        setLoading(false);
      }
    }
  };

  fetchProjects();

  return () => {
    cancelled = true;
  };
}, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: name === "projectKey" ? value.toUpperCase() : value,
    }));
  };

  const handleCreateProject = async (event) => {
    event.preventDefault();
    setError("");

    try {
      setSubmitting(true);

      await api.post("/projects", {
        name: formData.name.trim(),
        projectKey: formData.projectKey.trim(),
        description: formData.description.trim(),
      });

      setFormData({
        name: "",
        projectKey: "",
        description: "",
      });

      setShowForm(false);
      await loadProjects();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to create project."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="dashboard-page">
      <header className="dashboard-header">
        <div className="dashboard-brand">
          <div className="dashboard-logo">D</div>
          <span>DevFlow</span>
        </div>

        <div className="dashboard-user">
          <span>{user?.name}</span>
          <button className="logout-button" onClick={logout}>
            <LogOut size={17} />
            Logout
          </button>
        </div>
      </header>

      <main className="dashboard-content">
        <section className="dashboard-welcome">
          <div>
            <p className="dashboard-eyebrow">WORKSPACE</p>
            <h1>My Projects</h1>
            <p>Manage your development projects in one place.</p>
          </div>

          <button
            className="create-project-button"
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? <X size={18} /> : <Plus size={18} />}
            {showForm ? "Cancel" : "New Project"}
          </button>
        </section>

        {error && <div className="dashboard-error">{error}</div>}

        {showForm && (
          <section className="project-form-card">
            <h2>Create a project</h2>

            <form onSubmit={handleCreateProject}>
              <div className="project-form-grid">
                <div className="project-field">
                  <label htmlFor="projectName">Project name</label>
                  <input
                    id="projectName"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="e.g. DevFlow Platform"
                    required
                  />
                </div>

                <div className="project-field">
                  <label htmlFor="projectKey">Project key</label>
                  <input
                    id="projectKey"
                    name="projectKey"
                    value={formData.projectKey}
                    onChange={handleChange}
                    placeholder="e.g. DEV"
                    maxLength={10}
                    required
                  />
                </div>
              </div>

              <div className="project-field">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="What is this project about?"
                  rows={3}
                />
              </div>

              <button
                type="submit"
                className="create-project-button"
                disabled={submitting}
              >
                {submitting ? "Creating..." : "Create Project"}
              </button>
            </form>
          </section>
        )}

        <section className="projects-section">
          <div className="projects-heading">
            <h2>Your projects</h2>

            <button
              className="refresh-button"
              onClick={loadProjects}
              title="Refresh projects"
            >
              <RefreshCw size={17} />
            </button>
          </div>

          {loading ? (
            <p className="dashboard-empty">Loading projects...</p>
          ) : projects.length === 0 ? (
            <div className="dashboard-empty">
              <FolderKanban size={36} />
              <h3>No projects yet</h3>
              <p>Create your first project to get started.</p>
            </div>
          ) : (
            <div className="projects-grid">
              {projects.map((project) => (
                <Link
                  to={`/projects/${project.id}`}
                  className="project-card"
                  key={project.id}
                  style={{
                    textDecoration: "none",
                    color: "inherit",
                  }}
                >
                  <div className="project-card-top">
                    <div className="project-card-icon">
                      <FolderKanban size={22} />
                    </div>

                    <span className="project-status">
                      {project.status}
                    </span>
                  </div>

                  <h3>{project.name}</h3>

                  <p>
                    {project.description || "No description provided."}
                  </p>

                  <div className="project-card-footer">
                    <span>{project.projectKey}</span>
                    <span className="project-role">{project.role}</span>
                    <ArrowRight size={17} />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Dashboard;
