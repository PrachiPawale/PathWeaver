import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  GraduationCap,
  ArrowRight,
  Search,
  LoaderCircle,
  BookOpen,
} from "lucide-react";

import api from "../../services/api";
import "./ExplorePathways.css";

function ExplorePathways() {
  const [pathways, setPathways] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchPathways = async () => {
      try {
        const response = await api.get("/pathways/");
        setPathways(response.data);
      } catch (err) {
        console.error("Pathway loading error:", err);
        setError("Unable to load pathways. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchPathways();
  }, []);

  const filteredPathways = pathways.filter((pathway) =>
    `${pathway.title} ${pathway.description || ""}`
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  return (
    <div className="explore-page">
      <div className="explore-header">
        <div>
          <span className="explore-label">DISCOVER YOUR FUTURE</span>
          <h1>Explore Pathways</h1>
          <p>
            Find the right direction for your career after TY BSc IT.
            Explore courses, entrance exams and future opportunities.
          </p>
        </div>

        <div className="explore-header-icon">
          <GraduationCap size={65} />
        </div>
      </div>

      <div className="explore-search">
        <Search size={20} />
        <input
          type="text"
          placeholder="Search MCA, MSc IT, MBA..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="explore-section-heading">
        <div>
          <h2>Available Pathways</h2>
          <p>
            Explore your higher education opportunities.
          </p>
        </div>

        <span className="pathway-count">
          {filteredPathways.length} Pathways
        </span>
      </div>

      {loading && (
        <div className="explore-loading">
          <LoaderCircle className="explore-spinner" size={30} />
          <p>Loading pathways...</p>
        </div>
      )}

      {error && <div className="explore-error">{error}</div>}

      {!loading && !error && (
        <div className="explore-grid">
          {filteredPathways.length > 0 ? (
            filteredPathways.map((pathway) => (
              <div className="explore-card" key={pathway.id}>
                <div className="explore-card-top">
                  <div className="explore-card-icon">
                    <BookOpen size={25} />
                  </div>

                  <span className="explore-type">
                    {pathway.pathway_type || "Higher Education"}
                  </span>
                </div>

                <h3>{pathway.title}</h3>

                <p className="explore-description">
                  {pathway.description ||
                    "Explore the admission process, eligibility and career opportunities for this pathway."}
                </p>

                {pathway.duration_description && (
                  <p className="explore-duration">
                    Duration: {pathway.duration_description}
                  </p>
                )}

                <div className="explore-card-footer">
                  <Link to={`/pathway-map/${pathway.slug}`}>
                    Explore Pathway
                    <ArrowRight size={17} />
                  </Link>
                </div>
              </div>
            ))
          ) : (
            <div className="explore-empty">
              <GraduationCap size={40} />
              <h3>No pathways found</h3>
              <p>Try searching with another keyword.</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default ExplorePathways;