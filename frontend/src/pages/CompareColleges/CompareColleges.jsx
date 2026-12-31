import { useEffect, useState } from "react";
import {
    Search,
    Plus,
    X,
    GitCompareArrows,
    MapPin,
    GraduationCap,
    Building2,
    LoaderCircle,
    AlertCircle,
    ExternalLink,
} from "lucide-react";

import api from "../../services/api";
import "./CompareColleges.css";

const MAX_COLLEGES = 4;

function CompareColleges() {
    const [colleges, setColleges] = useState([]);
    const [selectedColleges, setSelectedColleges] = useState([]);
    const [search, setSearch] = useState("");
    const [course, setCourse] = useState("");

    const [comparison, setComparison] = useState([]);
    const [loading, setLoading] = useState(false);
    const [searchLoading, setSearchLoading] = useState(false);
    const [error, setError] = useState("");

    // Fetch colleges for selection
    useEffect(() => {
        let cancelled = false;

        const fetchColleges = async () => {
            try {
                const response = await api.get("/colleges/", {
                    params: {
                        limit: 100,
                        skip: 0,
                    },
                });

                if (!cancelled) {
                    setColleges(response.data.colleges || []);
                }
            } catch (err) {
                if (!cancelled) {
                    console.error(err);
                    setError("Unable to load colleges.");
                }
            }
        };

        fetchColleges();

        return () => {
            cancelled = true;
        };
    }, []);

    // Search colleges locally
    const filteredColleges = colleges.filter((college) =>
        college.name.toLowerCase().includes(search.toLowerCase())
    );

    // Select college
    const addCollege = (college) => {
        if (selectedColleges.length >= MAX_COLLEGES) {
            setError("You can compare a maximum of four colleges.");
            return;
        }

        if (selectedColleges.some((item) => item.id === college.id)) {
            return;
        }

        setError("");
        setSelectedColleges((previous) => [...previous, college]);
        setComparison([]);
    };

    // Remove college
    const removeCollege = (collegeId) => {
        setSelectedColleges((previous) =>
            previous.filter((college) => college.id !== collegeId)
        );

        setComparison([]);
        setError("");
    };

    // Compare selected colleges
    const handleCompare = async () => {
        if (selectedColleges.length < 2) {
            setError("Please select at least two colleges.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const params = new URLSearchParams();

            selectedColleges.forEach((college) => {
                params.append("college_ids", college.id);
            });

            if (course) {
                params.append("course_id", course);
            }

            const response = await api.get(
                `/colleges/compare?${params.toString()}`
            );

            setComparison(response.data.comparison || []);
        } catch (err) {
            console.error("Comparison error:", err);

            const detail = err.response?.data?.detail;

            setError(
                typeof detail === "string"
                    ? detail
                    : "Unable to compare colleges. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    const formatFees = (amount) => {
        if (amount === null || amount === undefined) {
            return "Not available";
        }

        return `₹${Number(amount).toLocaleString("en-IN")}`;
    };

    const getCourse = (college, courseName) => {
        return college.courses?.find(
            (item) => item.course_name === courseName
        );
    };

    // Collect all course names from comparison
    const courseNames = [
        ...new Set(
            comparison.flatMap((college) =>
                college.courses.map((item) => item.course_name)
            )
        ),
    ];

    return (
        <div className="compare-page">

            {/* HEADER */}

            <div className="compare-header">
                <div>
                    <span className="compare-eyebrow">
                        MAKE AN INFORMED DECISION
                    </span>

                    <h1>Compare Colleges</h1>

                    <p>
                        Compare colleges side by side and find the right
                        institution for your future.
                    </p>
                </div>

                <div className="compare-header-icon">
                    <GitCompareArrows size={35} />
                </div>
            </div>

            {/* COLLEGE SELECTION */}

            <section className="compare-selection-card">

                <div className="compare-section-heading">
                    <div>
                        <h2>Select Colleges</h2>
                        <p>
                            Choose 2 to 4 colleges for comparison.
                        </p>
                    </div>

                    <span className="compare-count">
                        {selectedColleges.length}/{MAX_COLLEGES} Selected
                    </span>
                </div>

                {/* SEARCH */}

                <div className="compare-search">
                    <Search size={19} />

                    <input
                        type="text"
                        placeholder="Search for a college..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                {/* AVAILABLE COLLEGES */}

                {search.trim() && (
                    <div className="compare-search-results">

                        {searchLoading ? (
                            <p>Searching colleges...</p>
                        ) : filteredColleges.length > 0 ? (

                            filteredColleges.map((college) => {
                                const alreadySelected = selectedColleges.some(
                                    (item) => item.id === college.id
                                );

                                return (
                                    <div
                                        className="compare-search-item"
                                        key={college.id}
                                    >
                                        <div className="compare-search-info">
                                            <Building2 size={20} />

                                            <div>
                                                <strong>{college.name}</strong>

                                                <span>
                                                    {college.city || "Location unavailable"}
                                                </span>
                                            </div>
                                        </div>

                                        <button
                                            onClick={() => addCollege(college)}
                                            disabled={
                                                alreadySelected ||
                                                selectedColleges.length >= MAX_COLLEGES
                                            }
                                        >
                                            {alreadySelected ? (
                                                "Added"
                                            ) : (
                                                <>
                                                    <Plus size={15} />
                                                    Add
                                                </>
                                            )}
                                        </button>
                                    </div>
                                );
                            })

                        ) : (
                            <p className="compare-empty-search">
                                No colleges found.
                            </p>
                        )}

                    </div>
                )}

                {/* SELECTED COLLEGES */}

                <div className="selected-colleges">

                    {selectedColleges.map((college, index) => (

                        <div
                            className="selected-college-card"
                            key={college.id}
                        >

                            <div className="selected-college-number">
                                {index + 1}
                            </div>

                            <div className="selected-college-info">
                                <strong>{college.name}</strong>

                                <span>
                                    <MapPin size={13} />
                                    {college.city || "Location unavailable"}
                                </span>
                            </div>

                            <button
                                onClick={() => removeCollege(college.id)}
                                aria-label="Remove college"
                            >
                                <X size={17} />
                            </button>

                        </div>

                    ))}

                    {selectedColleges.length < MAX_COLLEGES && (
                        <div className="compare-add-placeholder">
                            <Plus size={23} />

                            <span>
                                Add another college
                            </span>
                        </div>
                    )}

                </div>

                {/* COURSE FILTER */}

                <div className="compare-course-filter">
                    <label htmlFor="compare-course">
                        Compare a specific course (optional)
                    </label>

                    <select
                        id="compare-course"
                        value={course}
                        onChange={(e) => setCourse(e.target.value)}
                    >
                        <option value="">All Courses</option>

                        <option value="MCA">MCA</option>
                        <option value="MSc IT">MSc IT</option>
                        <option value="MBA">MBA</option>
                    </select>
                </div>

                {/* ERROR */}

                {error && (
                    <div className="compare-error">
                        <AlertCircle size={17} />
                        {error}
                    </div>
                )}

                {/* ACTION */}

                <button
                    className="compare-main-button"
                    onClick={handleCompare}
                    disabled={loading || selectedColleges.length < 2}
                >
                    {loading ? (
                        <>
                            <LoaderCircle className="compare-spinner" size={18} />
                            Comparing...
                        </>
                    ) : (
                        <>
                            <GitCompareArrows size={18} />
                            Compare Colleges
                        </>
                    )}
                </button>

            </section>

            {/* COMPARISON RESULTS */}

            {comparison.length > 0 && (

                <section className="comparison-results">

                    <div className="comparison-results-heading">
                        <div>
                            <span className="compare-eyebrow">
                                SIDE-BY-SIDE ANALYSIS
                            </span>

                            <h2>Comparison Results</h2>

                            <p>
                                Review the available verified information
                                before making your decision.
                            </p>
                        </div>
                    </div>

                    {/* COLLEGE COLUMNS */}

                    <div className="comparison-table-wrapper">

                        <table className="comparison-table">

                            <thead>
                                <tr>
                                    <th>Parameters</th>

                                    {comparison.map((college) => (
                                        <th key={college.college_id}>
                                            <div className="comparison-college-heading">
                                                <Building2 size={22} />

                                                <strong>{college.college_name}</strong>

                                                <span>
                                                    {college.city || "Location unavailable"}
                                                </span>

                                                {college.official_website && (
                                                    <a
                                                        href={college.official_website}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                    >
                                                        Official Website
                                                        <ExternalLink size={13} />
                                                    </a>
                                                )}
                                            </div>
                                        </th>
                                    ))}

                                </tr>
                            </thead>

                            <tbody>

                                <tr>
                                    <td>College Type</td>

                                    {comparison.map((college) => (
                                        <td key={college.college_id}>
                                            {college.college_type || "Not available"}
                                        </td>
                                    ))}
                                </tr>

                                <tr>
                                    <td>District</td>

                                    {comparison.map((college) => (
                                        <td key={college.college_id}>
                                            {college.district || "Not available"}
                                        </td>
                                    ))}
                                </tr>

                                <tr>
                                    <td>Affiliation</td>

                                    {comparison.map((college) => (
                                        <td key={college.college_id}>
                                            {college.affiliation || "Not available"}
                                        </td>
                                    ))}
                                </tr>

                                <tr>
                                    <td>Accreditation</td>

                                    {comparison.map((college) => (
                                        <td key={college.college_id}>
                                            {college.accreditation || "Not available"}
                                        </td>
                                    ))}
                                </tr>

                                {courseNames.map((courseName) => (

                                    <tr key={courseName} className="comparison-course-row">

                                        <td colSpan={comparison.length + 1}>
                                            <GraduationCap size={16} />
                                            {courseName}
                                        </td>

                                    </tr>

                                ))}

                                {courseNames.map((courseName) => {

                                    const rows = [
                                        {
                                            label: "Annual Fees",
                                            key: "annual_fees",
                                            format: formatFees,
                                        },
                                        {
                                            label: "Total Fees",
                                            key: "total_fees",
                                            format: formatFees,
                                        },
                                        {
                                            label: "Duration",
                                            key: "duration_years",
                                            format: (value) =>
                                                value !== null && value !== undefined
                                                    ? `${value} years`
                                                    : "Not available",
                                        },
                                        {
                                            label: "Intake Capacity",
                                            key: "intake_capacity",
                                            format: (value) =>
                                                value ?? "Not available",
                                        },
                                        {
                                            label: "Eligibility",
                                            key: "eligibility",
                                            format: (value) =>
                                                value || "Not available",
                                        },
                                    ];

                                    return rows.map((row) => (

                                        <tr key={`${courseName}-${row.key}`}>

                                            <td>{row.label}</td>

                                            {comparison.map((college) => {

                                                const item = getCourse(college, courseName);

                                                return (
                                                    <td key={college.college_id}>
                                                        {item
                                                            ? row.format(item[row.key])
                                                            : "Course not listed"}
                                                    </td>
                                                );

                                            })}

                                        </tr>

                                    ));

                                })}

                            </tbody>

                        </table>

                    </div>

                    <div className="comparison-disclaimer">
                        <AlertCircle size={17} />

                        <p>
                            Comparison uses available verified course records.
                            Missing information does not mean that a college
                            does not offer the course.
                        </p>
                    </div>

                </section>

            )}

        </div>
    );
}

export default CompareColleges;