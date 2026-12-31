import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

import {
    ArrowLeft,
    MapPin,
    Globe,
    GraduationCap,
    Building2,
    BookOpen,
    IndianRupee,
    Clock,
    Users,
    Award,
    Info,
    LoaderCircle,
    ExternalLink,
    Bookmark,
    Check,
} from "lucide-react";

import api from "../../services/api";
import "./CollegeDetails.css";

function CollegeDetails() {
    const { collegeId } = useParams();
    const navigate = useNavigate();

    const [college, setCollege] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [isSaved, setIsSaved] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saveMessage, setSaveMessage] = useState("");

    useEffect(() => {
        let cancelled = false;

        const checkSavedStatus = async () => {
            try {
                const response = await api.get("/saved-options/");

                const savedOptions = response.data.saved_options || [];

                const alreadySaved = savedOptions.some(
                    (item) => item.college_id === collegeId
                );

                if (!cancelled) {
                    setIsSaved(alreadySaved);
                }
            } catch (err) {
                console.error("Unable to check saved status:", err);
            }
        };

        if (collegeId) {
            checkSavedStatus();
        }

        return () => {
            cancelled = true;
        };
    }, [collegeId]);

    useEffect(() => {
        const fetchCollege = async () => {
            try {
                setLoading(true);
                setError("");

                const response = await api.get(`/colleges/${collegeId}`);

                setCollege(response.data);

            } catch (err) {
                console.error("College details error:", err);

                const detail = err.response?.data?.detail;

                setError(
                    typeof detail === "string"
                        ? detail
                        : Array.isArray(detail)
                            ? detail.map((item) => item.msg).join(", ")
                            : "Unable to load college details."
                );

            } finally {
                setLoading(false);
            }
        };

        if (collegeId) {
            fetchCollege();
        } else {
            setError("College ID is missing.");
            setLoading(false);
        }

    }, [collegeId]);


    const formatFees = (amount) => {
        if (amount === null || amount === undefined) {
            return "Not available";
        }

        return `₹${Number(amount).toLocaleString("en-IN")}`;
    };

    const handleSaveCollege = async () => {
        if (isSaved || saving) return;

        try {
            setSaving(true);
            setSaveMessage("");

            await api.post("/saved-options/", {
                college_id: collegeId,
                notes: null,
            });

            setIsSaved(true);
            setSaveMessage("College saved successfully!");
        } catch (err) {
            console.error("Save college error:", err);

            if (err.response?.status === 409) {
                setIsSaved(true);
                setSaveMessage("This college is already saved.");
            } else if (err.response?.status === 401) {
                setSaveMessage("Please log in to save colleges.");
            } else {
                const detail = err.response?.data?.detail;

                setSaveMessage(
                    typeof detail === "string"
                        ? detail
                        : "Unable to save this college. Please try again."
                );
            }
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return (
            <div className="college-details-state">
                <LoaderCircle className="college-spinner" size={35} />
                <p>Loading college information...</p>
            </div>
        );
    }

    if (error || !college) {
        return (
            <div className="college-details-state">
                <Info size={40} />

                <h3>College information unavailable</h3>

                <p>{error || "The requested college could not be found."}</p>

                <button onClick={() => navigate("/college-explorer")}>
                    <ArrowLeft size={17} />
                    Back to College Explorer
                </button>
            </div>
        );
    }

    return (
        <div className="college-details-page">

            {/* BACK BUTTON */}

            <button
                className="college-back-button"
                onClick={() => navigate("/college-explorer")}
            >
                <ArrowLeft size={18} />
                Back to College Explorer
            </button>

            {/* COLLEGE HERO */}

            <div className="college-details-hero">
                {saveMessage && (
                    <div className="college-save-message">
                        {saveMessage}
                    </div>
                )}

                <div className="college-details-icon">
                    <Building2 size={38} />
                </div>

                <div className="college-details-heading">

                    <span className="college-details-eyebrow">
                        COLLEGE INFORMATION
                    </span>

                    <h1>{college.name}</h1>

                    <div className="college-details-location">
                        <MapPin size={16} />

                        <span>
                            {[
                                college.city,
                                college.district,
                                college.state,
                            ]
                                .filter(Boolean)
                                .join(", ") || "Location not available"}
                        </span>
                    </div>

                </div>

                <div className="college-hero-actions">

                    {college.college_type && (
                        <span className="college-details-type">
                            {college.college_type}
                        </span>
                    )}

                    <button
                        className={`college-save-button ${isSaved ? "saved" : ""}`}
                        onClick={handleSaveCollege}
                        disabled={saving || isSaved}
                    >
                        {saving ? (
                            <LoaderCircle size={17} className="college-save-spinner" />
                        ) : isSaved ? (
                            <Check size={17} />
                        ) : (
                            <Bookmark size={17} />
                        )}

                        {saving
                            ? "Saving..."
                            : isSaved
                                ? "Saved"
                                : "Save College"}
                    </button>

                </div>

            </div>

            {/* OVERVIEW */}

            <section className="college-details-section">

                <div className="college-section-heading">
                    <div className="college-section-icon">
                        <Info size={19} />
                    </div>

                    <div>
                        <h2>College Overview</h2>
                        <p>Basic information about this institution.</p>
                    </div>
                </div>

                {college.description && (
                    <p className="college-description">
                        {college.description}
                    </p>
                )}

                <div className="college-info-grid">

                    <div className="college-info-item">
                        <span>College Type</span>
                        <strong>{college.college_type || "Not available"}</strong>
                    </div>

                    <div className="college-info-item">
                        <span>Affiliation</span>
                        <strong>{college.affiliation || "Not available"}</strong>
                    </div>

                    <div className="college-info-item">
                        <span>Accreditation</span>
                        <strong>{college.accreditation || "Not available"}</strong>
                    </div>

                    <div className="college-info-item">
                        <span>Address</span>
                        <strong>{college.address || "Not available"}</strong>
                    </div>

                </div>

                {college.official_website && (
                    <a
                        href={college.official_website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="college-website-button"
                    >
                        <Globe size={17} />
                        Visit Official Website
                        <ExternalLink size={15} />
                    </a>
                )}

            </section>

            {/* COURSES */}

            <section className="college-details-section">

                <div className="college-section-heading">
                    <div className="college-section-icon">
                        <GraduationCap size={20} />
                    </div>

                    <div>
                        <h2>Available Courses</h2>
                        <p>
                            Verified courses and admission information.
                        </p>
                    </div>
                </div>

                {college.courses?.length > 0 ? (

                    <div className="college-detail-course-list">

                        {college.courses.map((course) => (

                            <div
                                className="college-detail-course-card"
                                key={course.college_course_id}
                            >

                                <div className="college-detail-course-header">

                                    <div className="college-detail-course-icon">
                                        <BookOpen size={23} />
                                    </div>

                                    <div>
                                        <h3>{course.course_name}</h3>

                                        <span>
                                            {course.course_code || "Course code not available"}
                                        </span>
                                    </div>

                                    <span className="college-verified-badge">
                                        Verified
                                    </span>

                                </div>

                                <div className="college-course-detail-grid">

                                    <div className="college-course-detail-item">
                                        <IndianRupee size={18} />

                                        <div>
                                            <span>Annual Fees</span>
                                            <strong>
                                                {formatFees(course.annual_fees)}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="college-course-detail-item">
                                        <IndianRupee size={18} />

                                        <div>
                                            <span>Total Fees</span>
                                            <strong>
                                                {formatFees(course.total_fees)}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="college-course-detail-item">
                                        <Clock size={18} />

                                        <div>
                                            <span>Duration</span>
                                            <strong>
                                                {course.duration_years
                                                    ? `${course.duration_years} years`
                                                    : "Not available"}
                                            </strong>
                                        </div>
                                    </div>

                                    <div className="college-course-detail-item">
                                        <Users size={18} />

                                        <div>
                                            <span>Intake Capacity</span>
                                            <strong>
                                                {course.intake_capacity ?? "Not available"}
                                            </strong>
                                        </div>
                                    </div>

                                </div>

                                <div className="college-course-extra">

                                    <h4>Eligibility</h4>

                                    <p>
                                        {course.eligibility ||
                                            "Eligibility information is not available yet."}
                                    </p>

                                    <div className="college-academic-year">
                                        Academic Year: {course.academic_year}
                                    </div>

                                </div>

                            </div>

                        ))}

                    </div>

                ) : (

                    <div className="college-no-details">
                        <BookOpen size={35} />

                        <h3>Course information unavailable</h3>

                        <p>
                            Verified course information has not been added for
                            this college yet.
                        </p>
                    </div>

                )}

            </section>

            {/* DATA TRANSPARENCY */}

            <div className="college-transparency-note">

                <Award size={22} />

                <div>
                    <h3>Information Transparency</h3>

                    <p>
                        PathWeaver displays verified course information.
                        Details that have not yet been verified are shown
                        as unavailable rather than estimated.
                    </p>
                </div>

            </div>

        </div>
    );

}



export default CollegeDetails;