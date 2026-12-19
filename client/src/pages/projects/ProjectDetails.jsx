
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Plus,
  RefreshCw,
  MessageCircle,
  History,
  Send,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

import api from "../../services/api";
import "./ProjectDetails.css";

const getPayload = (response, key) => {
  const data = response.data?.data ?? response.data;
  return data?.[key] ?? data;
};

const getList = (response, keys) => {
  const data = response.data?.data ?? response.data;

  for (const key of keys) {
    if (Array.isArray(data?.[key])) return data[key];
  }

  return Array.isArray(data) ? data : [];
};

const formatDate = (date) => {
  if (!date) return "";
  return new Date(date).toLocaleString();
};

// Comments and activity for an individual issue
const IssueDiscussion = ({ issueId }) => {
  const [activeTab, setActiveTab] = useState("comments");
  const [expanded, setExpanded] = useState(false);
  const [comments, setComments] = useState([]);
  const [activities, setActivities] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadDiscussion = async () => {
    try {
      setLoading(true);
      setError("");

      const [commentResponse, activityResponse] = await Promise.all([
        api.get(`/issues/${issueId}/comments`),
        api.get(`/issues/${issueId}/activity`),
      ]);

      setComments(
        getList(commentResponse, ["comments"])
      );

      setActivities(
        getList(activityResponse, [
          "activities",
          "activityLogs",
          "logs",
          "activity",
        ])
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load discussion."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = () => {
    const nextExpanded = !expanded;
    setExpanded(nextExpanded);

    if (nextExpanded && !comments.length && !activities.length) {
      loadDiscussion();
    }
  };

  const handleCommentSubmit = async (event) => {
    event.preventDefault();

    if (!commentText.trim()) return;

    try {
      setSubmitting(true);
      setError("");

      await api.post(`/issues/${issueId}/comments`, {
        content: commentText.trim(),
      });

      setCommentText("");
      await loadDiscussion();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to post comment."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="issue-discussion">
      <button
        type="button"
        className="discussion-toggle"
        onClick={handleToggle}
      >
        <MessageCircle size={16} />
        Discussion & Activity
        {expanded ? (
          <ChevronUp size={17} />
        ) : (
          <ChevronDown size={17} />
        )}
      </button>

      {expanded && (
        <div className="discussion-content">
          <div className="discussion-tabs">
            <button
              type="button"
              className={
                activeTab === "comments" ? "active" : ""
              }
              onClick={() => setActiveTab("comments")}
            >
              <MessageCircle size={15} />
              Comments ({comments.length})
            </button>

            <button
              type="button"
              className={
                activeTab === "activity" ? "active" : ""
              }
              onClick={() => setActiveTab("activity")}
            >
              <History size={15} />
              Activity ({activities.length})
            </button>

            <button
              type="button"
              className="discussion-refresh"
              onClick={loadDiscussion}
              title="Refresh discussion"
            >
              <RefreshCw size={15} />
            </button>
          </div>

          {error && (
            <div className="project-details-error">{error}</div>
          )}

          {loading ? (
            <p className="discussion-empty">Loading...</p>
          ) : activeTab === "comments" ? (
            <>
              <form
                className="comment-form"
                onSubmit={handleCommentSubmit}
              >
                <textarea
                  value={commentText}
                  onChange={(event) =>
                    setCommentText(event.target.value)
                  }
                  placeholder="Write a comment..."
                  rows={2}
                  maxLength={3000}
                  required
                />

                <button
                  type="submit"
                  className="issue-primary-button"
                  disabled={submitting || !commentText.trim()}
                >
                  <Send size={15} />
                  {submitting ? "Posting..." : "Post Comment"}
                </button>
              </form>

              {comments.length === 0 ? (
                <p className="discussion-empty">
                  No comments yet. Start the discussion.
                </p>
              ) : (
                <div className="discussion-list">
                  {comments.map((comment) => (
                    <div
                      className="comment-item"
                      key={comment._id || comment.id}
                    >
                      <div className="comment-heading">
                        <strong>
                          {comment.author?.name ||
                            comment.authorId?.name ||
                            "User"}
                        </strong>
                        <span>
                          {formatDate(comment.createdAt)}
                        </span>
                      </div>

                      <p>{comment.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : (
            activities.length === 0 ? (
              <p className="discussion-empty">
                No activity recorded yet.
              </p>
            ) : (
              <div className="discussion-list">
                {activities.map((activity) => (
                  <div
                    className="activity-item"
                    key={activity._id || activity.id}
                  >
                    <div className="activity-heading">
                      <strong>
                        {activity.actor?.name ||
                          activity.actorId?.name ||
                          "User"}
                      </strong>
                      <span>
                        {formatDate(activity.createdAt)}
                      </span>
                    </div>

                    <p>
                      <strong>
                        {(activity.action || "updated")
                          .replaceAll("_", " ")}
                      </strong>

                      {activity.field && (
                        <> · {activity.field}</>
                      )}
                    </p>

                    {(activity.oldValue || activity.newValue) && (
                      <small>
                        {activity.oldValue || "—"} →{" "}
                        {activity.newValue || "—"}
                      </small>
                    )}
                  </div>
                ))}
              </div>
            )
          )}
        </div>
      )}
    </div>
  );
};

const ProjectDetails = () => {
  const { projectId } = useParams();

  const [project, setProject] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    title: "",
    description: "",
    priority: "medium",
  });

  useEffect(() => {
    let cancelled = false;

    const fetchData = async () => {
      try {
        const [projectResponse, issueResponse] = await Promise.all([
          api.get(`/projects/${projectId}`),
          api.get(`/projects/${projectId}/issues`),
        ]);

        const projectData = getPayload(projectResponse, "project");
        const issueData = getPayload(issueResponse, "issues");

        if (!cancelled) {
          setProject(projectData);
          setIssues(Array.isArray(issueData) ? issueData : []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load project details."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchData();

    return () => {
      cancelled = true;
    };
  }, [projectId]);

  const refreshIssues = async () => {
    try {
      const response = await api.get(
        `/projects/${projectId}/issues`
      );

      const data = getPayload(response, "issues");
      setIssues(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to refresh issues."
      );
    }
  };

  const handleCreateIssue = async (event) => {
    event.preventDefault();
    setError("");

    try {
      setSubmitting(true);

      await api.post(`/projects/${projectId}/issues`, {
        title: form.title.trim(),
        description: form.description.trim(),
        priority: form.priority,
      });

      setForm({
        title: "",
        description: "",
        priority: "medium",
      });

      setShowForm(false);
      await refreshIssues();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to create issue."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleIssueUpdate = async (issueId, updates) => {
    try {
      setError("");

      await api.patch(`/issues/${issueId}`, updates);
      await refreshIssues();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update issue."
      );
    }
  };

  if (loading) {
    return (
      <div className="project-details-loading">
        Loading project...
      </div>
    );
  }

  if (!project) {
    return (
      <main className="project-details-page">
        <p className="project-details-error">
          {error || "Project not found."}
        </p>
        <Link to="/dashboard">Back to dashboard</Link>
      </main>
    );
  }

  return (
    <main className="project-details-page">
      <header className="project-details-header">
        <Link to="/dashboard" className="back-link">
          <ArrowLeft size={18} />
          Projects
        </Link>

        <span className="project-details-brand">DevFlow</span>
      </header>

      <section className="project-details-content">
        <div className="project-overview">
          <span className="project-key">
            {project.projectKey}
          </span>
          <h1>{project.name}</h1>
          <p>
            {project.description || "No project description."}
          </p>
        </div>

        {error && (
          <div className="project-details-error">{error}</div>
        )}

        <section className="issues-section">
          <div className="issues-toolbar">
            <div>
              <h2>Issues</h2>
              <p>Track and manage project issues.</p>
            </div>

            <div className="issues-actions">
              <button
                className="issue-secondary-button"
                onClick={refreshIssues}
                title="Refresh issues"
              >
                <RefreshCw size={17} />
              </button>

              <button
                className="issue-primary-button"
                onClick={() => setShowForm(!showForm)}
              >
                <Plus size={17} />
                {showForm ? "Cancel" : "Create Issue"}
              </button>
            </div>
          </div>

          {showForm && (
            <form
              className="issue-form"
              onSubmit={handleCreateIssue}
            >
              <h3>Create new issue</h3>

              <label htmlFor="issueTitle">Issue title</label>
              <input
                id="issueTitle"
                value={form.title}
                onChange={(event) =>
                  setForm({ ...form, title: event.target.value })
                }
                placeholder="Describe the issue"
                required
              />

              <label htmlFor="issueDescription">
                Description
              </label>
              <textarea
                id="issueDescription"
                rows={3}
                value={form.description}
                onChange={(event) =>
                  setForm({
                    ...form,
                    description: event.target.value,
                  })
                }
                placeholder="Provide more details"
                required
              />

              <label htmlFor="issuePriority">Priority</label>
              <select
                id="issuePriority"
                value={form.priority}
                onChange={(event) =>
                  setForm({ ...form, priority: event.target.value })
                }
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="critical">Critical</option>
              </select>

              <button
                type="submit"
                className="issue-primary-button"
                disabled={submitting}
              >
                {submitting ? "Creating..." : "Create Issue"}
              </button>
            </form>
          )}

          {issues.length === 0 ? (
            <div className="issues-empty">
              <h3>No issues found</h3>
              <p>
                Create your first issue to start tracking work.
              </p>
            </div>
          ) : (
            <div className="issues-list">
              {issues.map((issue) => (
                <article
                  className="issue-card"
                  key={issue._id || issue.id}
                >
                  <div className="issue-card-main">
                    <div>
                      <span className="issue-key">
                        {issue.issueKey}
                      </span>
                      <h3>{issue.title}</h3>
                      <p>{issue.description}</p>
                    </div>

                    <div className="issue-controls">
                      <span className={`priority-${issue.priority}`}>
                        {issue.priority}
                      </span>

                      <select
                        aria-label={`Status for ${issue.issueKey}`}
                        value={issue.status}
                        onChange={(event) =>
                          handleIssueUpdate(
                            issue._id || issue.id,
                            { status: event.target.value }
                          )
                        }
                      >
                        <option value="open">Open</option>
                        <option value="in_progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                        <option value="closed">Closed</option>
                      </select>
                    </div>
                  </div>

                  <IssueDiscussion
                    issueId={issue._id || issue.id}
                  />
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
};

export default ProjectDetails;
