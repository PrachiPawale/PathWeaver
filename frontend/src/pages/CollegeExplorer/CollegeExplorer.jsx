import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
    Search,
    MapPin,
    GraduationCap,
    Building2,
    ArrowRight,
    SlidersHorizontal,
    LoaderCircle,
    RefreshCw,
    IndianRupee,
    X,
} from "lucide-react";

import api from "../../services/api";
import "./CollegeExplorer.css";

const PAGE_SIZE = 12;

function CollegeExplorer() {
    const navigate = useNavigate();

    const [colleges, setColleges] = useState([]);
    const [search, setSearch] = useState("");
    const [city, setCity] = useState("");
    const [district, setDistrict] = useState("");
    const [course, setCourse] = useState("");
    const [collegeType, setCollegeType] = useState("");

    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState("");
    const [total, setTotal] = useState(0);
    const [skip, setSkip] = useState(0);

    const fetchColleges = async (reset = true) => {
        try {
            if (reset) {
                setError("");
            }

            const currentSkip = reset ? 0 : skip;

            const response = await api.get("/colleges/", {
                params: {
                    search: search || undefined,
                    city: city || undefined,
                    district: district || undefined,
                    course: course || undefined,
                    college_type: collegeType || undefined,
                    skip: currentSkip,
                    limit: PAGE_SIZE,
                },
            });

            const data = response.data;

            setColleges((previous) =>
                reset ? data.colleges : [...previous, ...data.colleges]
            );

            setTotal(data.total);
            setSkip(currentSkip + data.colleges.length);

        } catch (err) {
            console.error("College loading error:", err);

            if (reset) {
                setError(
                    err.response?.data?.detail ||
                    "Unable to load colleges. Please try again."
                );
            }
        }
    };

    useEffect(() => {
        let cancelled = false;

        const loadColleges = async () => {
            try {
                const response = await api.get("/colleges/", {
                    params: {
                        skip: 0,
                        limit: PAGE_SIZE,
                    },
                });

                if (!cancelled) {
                    setColleges(response.data.colleges);
                    setTotal(response.data.total);
                    setSkip(response.data.colleges.length);
                }
            } catch (err) {
                if (!cancelled) {
                    console.error(err);
                    setError("Unable to load colleges. Please try again.");
                }
            } finally {
                if (!cancelled) {
                    setLoading(false);
                }
            }
        };

        loadColleges();

        return () => {
            cancelled = true;
        };
    }, []);

    const handleSearch = () => {
        setSkip(0);
        fetchColleges(true);
    };

    const clearFilters = () => {
        setSearch("");
        setCity("");
        setDistrict("");
        setCourse("");
        setCollegeType("");

        setSkip(0);

        // Fetch using cleared filters directly.
        setLoading(true);
        setError("");

        api
            .get("/colleges/", {
                params: { skip: 0, limit: PAGE_SIZE },
            })
            .then((response) => {
                setColleges(response.data.colleges);
                setTotal(response.data.total);
                setSkip(response.data.colleges.length);
            })
            .catch((err) => {
                setError(
                    err.response?.data?.detail || "Unable to load colleges."
                );
            })
            .finally(() => setLoading(false));
    };

    const formatFees = (amount) => {
        if (amount === null || amount === undefined) return null;

        return Number(amount).toLocaleString("en-IN");
    };

    const hasMore = colleges.length < total;

    return (
        <div className="college-explorer">

            {/* PAGE HEADER */}
            <div className="college-page-header">
                <div>
                    <span className="college-eyebrow">
                        EXPLORE YOUR OPTIONS
                    </span>

                    <h1>College Explorer</h1>

                    <p>
                        Discover colleges across Maharashtra and find the right
                        place for your next academic journey.
                    </p>
                </div>

                <div className="college-header-icon">
                    <GraduationCap size={38} />
                </div>
            </div>

            {/* SEARCH SECTION */}
            <div className="college-search-section">

                <div className="college-search-box">
                    <Search size={20} />

                    <input
                        type="text"
                        placeholder="Search colleges by name..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === "Enter") handleSearch();
                        }}
                    />

                    {search && (
                        <button
                            className="search-clear"
                            onClick={() => setSearch("")}
                            aria-label="Clear search"
                        >
                            <X size={17} />
                        </button>
                    )}

                    <button
                        className="college-search-button"
                        onClick={handleSearch}
                    >
                        Search
                    </button>
                </div>

                {/* FILTERS */}
                <div className="college-filters">

                    <div className="filter-heading">
                        <SlidersHorizontal size={17} />
                        <span>Filters</span>
                    </div>

                    <select
                        value={city}
                        onChange={(e) => setCity(e.target.value)}
                    >
                        <option value="">All Cities</option>
                        <option value="Pune">Pune</option>
                        <option value="Mumbai">Mumbai</option>
                        <option value="Nagpur">Nagpur</option>
                        <option value="Nashik">Nashik</option>
                        <option value="Kolhapur">Kolhapur</option>
                        <option value="Chhatrapati Sambhajinagar">
                            Chhatrapati Sambhajinagar
                        </option>
                    </select>

                    <input
                        type="text"
                        placeholder="District"
                        value={district}
                        onChange={(e) => setDistrict(e.target.value)}
                    />

                    <select
                        value={course}
                        onChange={(e) => setCourse(e.target.value)}
                    >
                        <option value="">All Courses</option>
                        <option value="MCA">MCA</option>
                        <option value="MSc IT">MSc IT</option>
                        <option value="MBA">MBA</option>
                    </select>

                    <select
                        value={collegeType}
                        onChange={(e) => setCollegeType(e.target.value)}
                    >
                        <option value="">All College Types</option>
                        <option value="Government">Government</option>
                        <option value="Private">Private</option>
                        <option value="Autonomous">Autonomous</option>
                    </select>

                    <button
                        className="filter-apply-button"
                        onClick={handleSearch}
                    >
                        Apply Filters
                    </button>

                    <button
                        className="filter-clear-button"
                        onClick={clearFilters}
                    >
                        Clear
                    </button>

                </div>
            </div>

            {/* RESULTS HEADER */}
            <div className="college-results-header">
                <div>
                    <h2>Available Colleges</h2>
                    <p>
                        {loading
                            ? "Finding colleges..."
                            : `${total} colleges found`}
                    </p>
                </div>
            </div>

            {/* LOADING */}
            {loading && (
                <div className="college-state">
                    <LoaderCircle className="college-spinner" size={32} />
                    <p>Finding colleges for you...</p>
                </div>
            )}

            {/* ERROR */}
            {!loading && error && (
                <div className="college-state college-error">
                    <p>{error}</p>

                    <button onClick={() => fetchColleges(true)}>
                        <RefreshCw size={16} />
                        Try Again
                    </button>
                </div>
            )}

            {/* EMPTY STATE */}
            {!loading && !error && colleges.length === 0 && (
                <div className="college-state">
                    <Building2 size={42} />

                    <h3>No colleges found</h3>

                    <p>
                        Try changing your search or filters.
                    </p>

                    <button onClick={clearFilters}>
                        Clear Filters
                    </button>
                </div>
            )}

            {/* COLLEGE CARDS */}
            {!loading && !error && colleges.length > 0 && (
                <>
                    <div className="college-grid">

                        {colleges.map((college) => (
                            <div
                                className="college-card"
                                key={college.id}
                            >

                                <div className="college-card-top">

                                    <div className="college-logo">
                                        <Building2 size={25} />
                                    </div>

                                    {college.college_type && (
                                        <span className="college-type-badge">
                                            {college.college_type}
                                        </span>
                                    )}

                                </div>

                                <h3>{college.name}</h3>

                                <div className="college-location">
                                    <MapPin size={15} />

                                    <span>
                                        {[college.city, college.district, college.state]
                                            .filter(Boolean)
                                            .join(", ") || "Location not available"}
                                    </span>
                                </div>

                                {college.affiliation && (
                                    <p className="college-affiliation">
                                        {college.affiliation}
                                    </p>
                                )}

                                <div className="college-card-divider" />

                                <div className="college-course-section">
                                    <div className="college-card-label">
                                        <GraduationCap size={16} />
                                        Available Courses
                                    </div>

                                    {college.courses?.length > 0 ? (
                                        <div className="college-course-list">

                                            {college.courses.map((item) => (
                                                <div
                                                    className="college-course-item"
                                                    key={item.college_course_id}
                                                >
                                                    <span>{item.course_name}</span>

                                                    {item.annual_fees !== null &&
                                                        item.annual_fees !== undefined && (
                                                            <span className="college-fees">
                                                                <IndianRupee size={13} />
                                                                {formatFees(item.annual_fees)}
                                                                <small>/year</small>
                                                            </span>
                                                        )}
                                                </div>
                                            ))}

                                        </div>
                                    ) : (
                                        <p className="college-no-course">
                                            No verified course information available yet.
                                        </p>
                                    )}
                                </div>

                                <button
                                    className="college-details-button"
                                    onClick={() =>
                                        navigate(`/college/${college.id}`)
                                    }
                                >
                                    View College Details
                                    <ArrowRight size={17} />
                                </button>

                            </div>
                        ))}

                    </div>

                    {/* LOAD MORE */}
                    {hasMore && (
                        <div className="college-load-more">
                            <button
                                onClick={() => fetchColleges(false)}
                                disabled={loadingMore}
                            >
                                {loadingMore ? (
                                    <>
                                        <LoaderCircle
                                            size={17}
                                            className="college-spinner"
                                        />
                                        Loading...
                                    </>
                                ) : (
                                    "Load More Colleges"
                                )}
                            </button>
                        </div>
                    )}

                </>
            )}

        </div>
    );
}

export default CollegeExplorer;