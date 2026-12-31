import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import Login from "./pages/Login/Login";
import Register from "./pages/Register/Register";
import Profile from "./pages/Profile/Profile";
import Dashboard from "./pages/Dashboard/Dashboard";
import ExplorePathways from "./pages/Explorepathways/Explorepathways";
import PathwayMap from "./pages/PathwayMap/PathwayMap";
import CollegeExplorer from "./pages/CollegeExplorer/CollegeExplorer";
import CollegeDetails from "./pages/CollegeDetails/CollegeDetails";
import CompareColleges from "./pages/CompareColleges/CompareColleges";
import SavedOptions from "./pages/SavedOptions/SavedOptions";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route
          path="/"
          element={<Navigate to="/login" replace />}
        />

        <Route
          path="/login"
          element={<Login />}
        />

        <Route
          path="/register"
          element={<Register />}
        />

        <Route
          path="/profile"
          element={<Profile />}
        />

        <Route
          path="/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/explore-pathways"
          element={<ExplorePathways />}
        />

        <Route
          path="/pathway-map/:slug"
          element={<PathwayMap />}
        />

        <Route
          path="/college-explorer"
          element={<CollegeExplorer />}
        />

        <Route
          path="/college/:collegeId"
          element={<CollegeDetails />}
        />

        <Route
          path="/compare-colleges"
          element={<CompareColleges />}
        />

        <Route
          path="/saved-options"
          element={<SavedOptions />}
        />


      </Routes>
    </BrowserRouter>
  );
}

export default App;