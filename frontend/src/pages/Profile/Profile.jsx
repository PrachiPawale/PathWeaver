import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

import api from "../../services/api";
import { supabase } from "../../lib/supabase";

function Profile() {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [message, setMessage] = useState("");
    const [isExistingProfile, setIsExistingProfile] = useState(false);

    const [form, setForm] = useState({
        full_name: "",
        email: "",
        education_level: "Undergraduate",
        current_course: "TY BSc IT",
        graduation_year: "",
        preferred_pathway: "",
        preferred_location: "",
        budget_min: "",
        budget_max: "",
        category: "",
    });

    useEffect(() => {
        loadProfile();
    }, []);

    const loadProfile = async () => {
        try {
            const { data: { user }, error } = await supabase.auth.getUser();

            if (error || !user) {
                navigate("/login");
                return;
            }

            setForm((previous) => ({
                ...previous,
                email: user.email || "",
                full_name: user.user_metadata?.full_name || "",
            }));

            try {
                const response = await api.get("/profiles/me");

                setForm({
                    full_name: response.data.full_name || "",
                    email: response.data.email || user.email || "",
                    education_level: response.data.education_level || "",
                    current_course: response.data.current_course || "",
                    graduation_year: response.data.graduation_year || "",
                    preferred_pathway: response.data.preferred_pathway || "",
                    preferred_location: response.data.preferred_location || "",
                    budget_min: response.data.budget_min ?? "",
                    budget_max: response.data.budget_max ?? "",
                    category: response.data.category || "",
                });

                setIsExistingProfile(true);

            } catch (error) {
                if (error.response?.status !== 404) {
                    throw error;
                }

                setIsExistingProfile(false);
            }

        } catch (error) {
            setMessage(
                error.response?.data?.detail ||
                error.message ||
                "Unable to load profile."
            );
        } finally {
            setLoading(false);
        }
    };

    // Keep useEffect AFTER loadProfile
    useEffect(() => {
        loadProfile();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setForm((previous) => ({
            ...previous,
            [name]: value,
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        setMessage("");

        if (
            form.budget_min !== "" &&
            form.budget_max !== "" &&
            Number(form.budget_min) > Number(form.budget_max)
        ) {
            setMessage("Minimum budget cannot exceed maximum budget.");
            return;
        }

        if (
            form.graduation_year !== "" &&
            (
                !Number.isInteger(Number(form.graduation_year)) ||
                Number(form.graduation_year) < 2000 ||
                Number(form.graduation_year) > 2100
            )
        ) {
            setMessage("Please enter a valid graduation year.");
            return;
        }

        const payload = {
            ...form,
            graduation_year:
                form.graduation_year === ""
                    ? null
                    : Number(form.graduation_year),

            budget_min:
                form.budget_min === ""
                    ? null
                    : Number(form.budget_min),

            budget_max:
                form.budget_max === ""
                    ? null
                    : Number(form.budget_max),
        };

        setSaving(true);

        try {
            if (isExistingProfile) {
                await api.put("/profiles/me", payload);
                setMessage("Profile updated successfully!");
            } else {
                await api.post("/profiles/me", payload);
                setIsExistingProfile(true);
                setMessage("Profile created successfully!");
            }

        } catch (error) {
            setMessage(
                error.response?.data?.detail ||
                error.message ||
                "Unable to save profile."
            );
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate("/login");
    };

    if (loading) {
        return <div className="profile-loading">Loading profile...</div>;
    }

    return (
        <div className="profile-page">

            <header className="profile-header">
                <div>
                    <h2>PathWeaver</h2>
                    <p>Your future, mapped with confidence.</p>
                </div>

                <button onClick={handleLogout} className="logout-button">
                    Logout
                </button>
            </header>

            <main className="profile-content">

                <div className="profile-heading">
                    <h1>My Profile</h1>
                    <p>
                        Tell us about your academic background and future preferences.
                    </p>
                </div>

                <form onSubmit={handleSubmit} className="profile-form">

                    <section className="profile-section">
                        <h3>Personal Information</h3>

                        <div className="profile-grid">

                            <div className="form-group">
                                <label>Full Name</label>
                                <input
                                    type="text"
                                    name="full_name"
                                    value={form.full_name}
                                    onChange={handleChange}
                                    placeholder="Enter your full name"
                                />
                            </div>

                            <div className="form-group">
                                <label>Email Address</label>
                                <input
                                    type="email"
                                    name="email"
                                    value={form.email}
                                    readOnly
                                />
                            </div>

                        </div>
                    </section>

                    <section className="profile-section">
                        <h3>Academic Information</h3>

                        <div className="profile-grid">

                            <div className="form-group">
                                <label>Education Level</label>

                                <select
                                    name="education_level"
                                    value={form.education_level}
                                    onChange={handleChange}
                                >
                                    <option value="">Select education level</option>
                                    <option value="Undergraduate">Undergraduate</option>
                                    <option value="Graduate">Graduate</option>
                                    <option value="Postgraduate">Postgraduate</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Current Course</label>

                                <select
                                    name="current_course"
                                    value={form.current_course}
                                    onChange={handleChange}
                                >
                                    <option value="">Select your course</option>
                                    <option value="TY BSc IT">TY BSc IT</option>
                                    <option value="TY BSc CS">TY BSc CS</option>
                                    <option value="BCA">BCA</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Expected Graduation Year</label>

                                <input
                                    type="number"
                                    name="graduation_year"
                                    value={form.graduation_year}
                                    onChange={handleChange}
                                    placeholder="Example: 2027"
                                    min="2000"
                                    max="2100"
                                />
                            </div>

                            <div className="form-group">
                                <label>Category</label>

                                <select
                                    name="category"
                                    value={form.category}
                                    onChange={handleChange}
                                >
                                    <option value="">Select category</option>
                                    <option value="OPEN">OPEN</option>
                                    <option value="OBC">OBC</option>
                                    <option value="SC">SC</option>
                                    <option value="ST">ST</option>
                                    <option value="VJ/DT">VJ/DT</option>
                                    <option value="NT">NT</option>
                                    <option value="SBC">SBC</option>
                                    <option value="EWS">EWS</option>
                                    <option value="Other">Other</option>
                                </select>
                            </div>

                        </div>
                    </section>

                    <section className="profile-section">
                        <h3>Future Preferences</h3>

                        <div className="profile-grid">

                            <div className="form-group">
                                <label>Preferred Pathway</label>

                                <select
                                    name="preferred_pathway"
                                    value={form.preferred_pathway}
                                    onChange={handleChange}
                                >
                                    <option value="">Select your interest</option>
                                    <option value="MCA">MCA</option>
                                    <option value="MSc IT">MSc IT</option>
                                    <option value="MBA">MBA</option>
                                    <option value="Job">Job</option>
                                    <option value="Abroad Studies">Abroad Studies</option>
                                    <option value="Undecided">Not Decided Yet</option>
                                </select>
                            </div>

                            <div className="form-group">
                                <label>Preferred Location</label>

                                <input
                                    type="text"
                                    name="preferred_location"
                                    value={form.preferred_location}
                                    onChange={handleChange}
                                    placeholder="Example: Mumbai, Pune"
                                />
                            </div>

                            <div className="form-group">
                                <label>Minimum Budget (₹)</label>

                                <input
                                    type="number"
                                    name="budget_min"
                                    value={form.budget_min}
                                    onChange={handleChange}
                                    placeholder="Minimum budget"
                                    min="0"
                                />
                            </div>

                            <div className="form-group">
                                <label>Maximum Budget (₹)</label>

                                <input
                                    type="number"
                                    name="budget_max"
                                    value={form.budget_max}
                                    onChange={handleChange}
                                    placeholder="Maximum budget"
                                    min="0"
                                />
                            </div>

                        </div>
                    </section>

                    {message && (
                        <div className="profile-message">
                            {message}
                        </div>
                    )}

                    <div className="profile-actions">
                        <button type="submit" disabled={saving}>
                            {saving
                                ? "Saving..."
                                : isExistingProfile
                                    ? "Update Profile"
                                    : "Save Profile"}
                        </button>
                    </div>

                </form>
            </main>
        </div>
    );
}

export default Profile;