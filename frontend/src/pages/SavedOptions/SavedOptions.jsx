import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import {
  Bookmark,
  GraduationCap,
  Building2,
  BookOpen,
  MapPin,
  Trash2,
  ExternalLink,
  Search,
  LoaderCircle,
  AlertCircle,
  BookmarkX,
  ArrowRight,
} from "lucide-react";

import api from "../../services/api";
import "./SavedOptions.css";

function SavedOptions() {
  const navigate = useNavigate();

  const [options, setOptions] = useState([]);
  const [activeFilter, setActiveFilter] = useState("all");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // Fetch saved options
  useEffect(() => {
    let cancelled = false;

    const fetchSavedOptions = async () => {
      try {
        const response = await api.get("/saved-options/");

        if (!cancelled) {
          setOptions(response.data.saved_options || []);
          setError("");
        }
      } catch (err) {
        if (!cancelled) {
          console.error("Saved options error:", err);

          const detail = err.response?.data?.detail;

          setError(
            typeof detail === "string"
              ? detail
              : "Unable to load your saved options."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchSavedOptions();

    return () => {
      cancelled = true;
    };
  }, []);

  // Remove saved option
  const handleRemove = async (optionId) => {
    const confirmed = window.confirm(
      "Are you sure you want to remove this saved option?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(optionId);

      await api.delete(`/saved-options/${optionId}`);

      setOptions((previous) =>
        previous.filter((item) => item.id !== optionId)
      );
    } catch (err) {
      console.error("Remove saved option error:", err);

      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to remove this saved option."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // Filter options
  const filteredOptions = options.filter((item) => {
    const matchesFilter =
      activeFilter === "all" || item.type === activeFilter;

    const matchesSearch =
      item.title?.toLowerCase().includes(search.toLowerCase()) ||
      item.subtitle?.toLowerCase().includes(search.toLowerCase());

    return matchesFilter && matchesSearch;
  });

  // Count categories
  const collegeCount = options.filter(
    (item) => item.type === "college"
  ).length;

  const courseCount = options.filter(
    (item) => item.type === "course"
  ).length;

  const pathwayCount = options.filter(
    (item) => item.type === "pathway"
  ).length;

  // Navigate to relevant page
  const handleOpen = (item) => {
    if (item.type === "college" && item.college_id) {
      navigate(`/college/${item.college_id}`);
    } else if (item.type === "pathway" && item.slug) {
      navigate(`/pathway-map/${item.slug}`);
    } else if (item.type === "course") {
      navigate("/college-explorer");
    } else {
      navigate("/explore-pathways");
    }
  };

  const getIcon = (type) => {
    switch (type) {
      case "college":
        return <Building2 size={22} />;

      case "course":
        return <BookOpen size={22} />;

      case "pathway":
        return <GraduationCap size={22} />;

      default:
        return <Bookmark size={22} />;
    }
  };

  const getLabel = (type) => {
    switch (type) {
      case "college":
        return "College";

      case "course":
        return "Course";

      case "pathway":
        return "Pathway";

      default:
        return "Saved Option";
    }
  };

  return (
    <div className="saved-page">

      {/* HEADER */}

      <div className="saved-header">
        <div>
          <span className="saved-eyebrow">
            YOUR PERSONAL COLLECTION
          </span>

          <h1>Saved Options</h1>

          <p>
            Keep track of colleges, courses and pathways
            you're interested in.
          </p>
        </div>

        <div className="saved-header-icon">
          <Bookmark size={34} />
        </div>
      </div>

      {/* SUMMARY CARDS */}

      <div className="saved-summary-grid">

        <div className="saved-summary-card">
          <div className="saved-summary-icon total">
            <Bookmark size={21} />
          </div>

          <div>
            <span>Total Saved</span>
            <h2>{options.length}</h2>
          </div>
        </div>

        <div className="saved-summary-card">
          <div className="saved-summary-icon college">
            <Building2 size={21} />
          </div>

          <div>
            <span>Colleges</span>
            <h2>{collegeCount}</h2>
          </div>
        </div>

        <div className="saved-summary-card">
          <div className="saved-summary-icon course">
            <BookOpen size={21} />
          </div>

          <div>
            <span>Courses</span>
            <h2>{courseCount}</h2>
          </div>
        </div>

        <div className="saved-summary-card">
          <div className="saved-summary-icon pathway">
            <GraduationCap size={21} />
          </div>

          <div>
            <span>Pathways</span>
            <h2>{pathwayCount}</h2>
          </div>
        </div>

      </div>

      {/* SAVED OPTIONS SECTION */}

      <section className="saved-content">

        <div className="saved-content-heading">
          <div>
            <h2>Your Collection</h2>

            <p>
              {options.length} saved{" "}
              {options.length === 1 ? "option" : "options"}
            </p>
          </div>

          <div className="saved-search">
            <Search size={17} />

            <input
              type="text"
              placeholder="Search saved options..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        {/* FILTERS */}

        <div className="saved-filters">

          {[
            { label: "All", value: "all" },
            { label: "Colleges", value: "college" },
            { label: "Courses", value: "course" },
            { label: "Pathways", value: "pathway" },
          ].map((filter) => (

            <button
              key={filter.value}
              className={
                activeFilter === filter.value ? "active" : ""
              }
              onClick={() => setActiveFilter(filter.value)}
            >
              {filter.label}
            </button>

          ))}

        </div>

        {/* LOADING */}

        {loading && (
          <div className="saved-state">
            <LoaderCircle className="saved-spinner" size={30} />
            <p>Loading your saved options...</p>
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="saved-error">
            <AlertCircle size={20} />
            <span>{error}</span>

            <button onClick={() => window.location.reload()}>
              Retry
            </button>
          </div>
        )}

        {/* EMPTY STATE */}

        {!loading && !error && options.length === 0 && (
          <div className="saved-empty">
            <div className="saved-empty-icon">
              <BookmarkX size={36} />
            </div>

            <h3>No saved options yet</h3>

            <p>
              Start exploring colleges and pathways.
              Save the ones that interest you and find them here.
            </p>

            <button onClick={() => navigate("/college-explorer")}>
              Explore Colleges
              <ArrowRight size={17} />
            </button>
          </div>
        )}

        {/* FILTERED EMPTY STATE */}

        {!loading &&
          !error &&
          options.length > 0 &&
          filteredOptions.length === 0 && (
            <div className="saved-state">
              <Search size={27} />
              <p>No matching saved options found.</p>
            </div>
          )}

        {/* SAVED CARDS */}

        {!loading && !error && filteredOptions.length > 0 && (

          <div className="saved-options-grid">

            {filteredOptions.map((item) => (

              <article className="saved-option-card" key={item.id}>

                <div className="saved-card-top">

                  <div className={`saved-card-icon ${item.type}`}>
                    {getIcon(item.type)}
                  </div>

                  <span className={`saved-type-badge ${item.type}`}>
                    {getLabel(item.type)}
                  </span>

                  <button
                    className="saved-delete-button"
                    onClick={() => handleRemove(item.id)}
                    disabled={deletingId === item.id}
                    title="Remove saved option"
                  >
                    {deletingId === item.id ? (
                      <LoaderCircle
                        size={18}
                        className="saved-spinner"
                      />
                    ) : (
                      <Trash2 size={18} />
                    )}
                  </button>

                </div>

                <h3>{item.title || "Information unavailable"}</h3>

                <p className="saved-option-subtitle">
                  {item.subtitle || "No additional information available"}
                </p>

                {item.notes && (
                  <div className="saved-notes">
                    <strong>Your Note</strong>
                    <p>{item.notes}</p>
                  </div>
                )}

                <div className="saved-card-footer">

                  {item.type === "college" && item.subtitle && (
                    <span>
                      <MapPin size={14} />
                      {item.subtitle}
                    </span>
                  )}

                  <button onClick={() => handleOpen(item)}>
                    View Details
                    <ExternalLink size={14} />
                  </button>

                </div>

              </article>

            ))}

          </div>
        )}

      </section>

    </div>
  );
}

export default SavedOptions;