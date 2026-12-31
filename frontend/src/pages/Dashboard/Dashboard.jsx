import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
    GraduationCap,
    BookOpen,
    ClipboardList,
    UserRound,
    ArrowRight,
    MapPin,
    CalendarDays,
    LoaderCircle,
} from "lucide-react";

import api from "../../services/api";
import "./Dashboard.css";

function Dashboard() {
    const [profile, setProfile] = useState(null);
    const [pathways, setPathways] = useState([]);
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const loadDashboard = async () => {
            try {
                const [profileRes, pathwaysRes, examsRes] =
                    await Promise.allSettled([
                        api.get("/profiles/me"),
                        api.get("/pathways/"),
                        api.get("/exams/"),
                    ]);

                if (profileRes.status === "fulfilled") {
                    setProfile(profileRes.value.data);
                }

                if (pathwaysRes.status === "fulfilled") {
                    setPathways(pathwaysRes.value.data);
                }

                if (examsRes.status === "fulfilled") {
                    setExams(examsRes.value.data);
                }

                if (
                    profileRes.status === "rejected" &&
                    pathwaysRes.status === "rejected" &&
                    examsRes.status === "rejected"
                ) {
                    setError("Unable to load dashboard information.");
                }
            } catch {
                setError("Something went wrong while loading your dashboard.");
            } finally {
                setLoading(false);
            }
        };

        loadDashboard();
    }, []);

    if (loading) {
        return (
            <div className="dashboard-loading">
                <LoaderCircle size={30} className="loading-icon" />
                <p>Loading your dashboard...</p>
            </div>
        );
    }

    return (
        <div className="dashboard-page">
            <header className="dashboard-header">
                <div>
                    <p className="dashboard-label">STUDENT DASHBOARD</p>
                    <h1>
                        Welcome back, {profile?.full_name?.split(" ")[0] || "Student"}!
                    </h1>
                    <p className="dashboard-subtitle">
                        Your next step starts here. Explore the opportunities waiting
                        after your graduation.
                    </p>
                </div>

                <Link to="/profile" className="profile-button">
                    <UserRound size={17} />
                    My Profile
                </Link>
            </header>

            {error && <div className="dashboard-error">{error}</div>}

            <section className="dashboard-welcome-card">
                <div>
                    <span className="welcome-tag">YOUR FUTURE, YOUR PATH</span>
                    <h2>Discover what comes after TY BSc IT.</h2>
                    <p>
                        Explore higher education, entrance exams and career pathways
                        with verified information.
                    </p>
                    <Link to="/explore-pathways" className="welcome-button">
                        Explore Pathways <ArrowRight size={17} />
                    </Link>
                </div>

                <div className="welcome-icon">
                    <GraduationCap size={85} strokeWidth={1.2} />
                </div>
            </section>

            <section className="dashboard-stats">
                <div className="stat-card">
                    <div className="stat-icon purple">
                        <BookOpen size={22} />
                    </div>
                    <div>
                        <p>Available Pathways</p>
                        <h3>{pathways.length}</h3>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon blue">
                        <ClipboardList size={22} />
                    </div>
                    <div>
                        <p>Entrance Exams</p>
                        <h3>{exams.length}</h3>
                    </div>
                </div>

                <div className="stat-card">
                    <div className="stat-icon green">
                        <UserRound size={22} />
                    </div>
                    <div>
                        <p>Profile Status</p>
                        <h3>{profile ? "Completed" : "Pending"}</h3>
                    </div>
                </div>
            </section>

            <section className="dashboard-section">
                <div className="section-heading">
                    <div>
                        <h2>Explore Pathways</h2>
                        <p>Choose a direction for your future.</p>
                    </div>
                    <Link to="/explore-pathways" className="view-all">
                        View all <ArrowRight size={16} />
                    </Link>
                </div>

                <div className="pathway-grid">
                    {pathways.length > 0 ? (
                        pathways.map((pathway) => (
                            <div className="pathway-card" key={pathway.id}>
                                <div className="pathway-card-icon">
                                    <GraduationCap size={24} />
                                </div>

                                <h3>{pathway.title}</h3>
                                <p>
                                    {pathway.description ||
                                        "Explore eligibility, admission steps and career opportunities."}
                                </p>

                                <Link
                                    to={`/pathway-map/${pathway.slug}`}
                                    className="pathway-link"
                                >
                                    View pathway <ArrowRight size={16} />
                                </Link>
                            </div>
                        ))
                    ) : (
                        <div className="dashboard-empty">
                            No published pathways are available yet.
                        </div>
                    )}
                </div>
            </section>

            <section className="dashboard-section">
                <div className="section-heading">
                    <div>
                        <h2>Entrance Exams</h2>
                        <p>Keep track of important entrance examinations.</p>
                    </div>
                </div>

                <div className="exam-list">
                    {exams.length > 0 ? (
                        exams.map((exam) => (
                            <div className="exam-card" key={exam.id}>
                                <div className="exam-icon">
                                    <CalendarDays size={22} />
                                </div>

                                <div className="exam-details">
                                    <h3>{exam.exam_name}</h3>
                                    <p>{exam.exam_code || "Entrance Examination"}</p>
                                </div>

                                <span className="exam-status">
                                    {(exam.status || "Information pending").replaceAll("_", " ")}
                                </span>
                            </div>
                        ))
                    ) : (
                        <div className="dashboard-empty">
                            No entrance exams are available.
                        </div>
                    )}
                </div>
            </section>

            <section className="dashboard-bottom">
                <div>
                    <MapPin size={20} />
                    <span>
                        Preferred location: {profile?.preferred_location || "Not specified"}
                    </span>
                </div>

                <Link to="/profile">
                    Update your profile <ArrowRight size={16} />
                </Link>
            </section>
        </div>
    );
}

export default Dashboard;