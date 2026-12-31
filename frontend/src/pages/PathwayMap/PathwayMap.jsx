import { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  Handle,
  Position,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";
import {
  ArrowLeft,
  GraduationCap,
  BookOpen,
  Info,
  LoaderCircle,
  Bookmark,
  Check,
} from "lucide-react";

import api from "../../services/api";
import "./PathwayMap.css";

function PathwayNode({ data }) {
  return (
    <div
      className={`pathway-flow-node ${data.isStart ? "start-node" : ""}`}
    >
      <Handle type="target" position={Position.Left} />

      <div className="flow-node-icon">
        {data.isStart ? (
          <GraduationCap size={23} />
        ) : (
          <BookOpen size={21} />
        )}
      </div>

      <div>
        <span className="flow-node-type">{data.type}</span>
        <h3>{data.label}</h3>
        <p>{data.description}</p>
      </div>

      <Handle type="source" position={Position.Right} />
    </div>
  );
}

const nodeTypes = {
  pathwayNode: PathwayNode,
};

function PathwayMap() {
  const { slug } = useParams();

  const [pathway, setPathway] = useState(null);
  const [steps, setSteps] = useState([]);
  const [selectedStep, setSelectedStep] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Save pathway states
  const [isSaved, setIsSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  useEffect(() => {
    const fetchPathwayMap = async () => {
      setLoading(true);
      setError("");
      setSelectedStep(null);
      setIsSaved(false);
      setSaveMessage("");

      try {
        const response = await api.get(`/pathways/${slug}/map`);

        setPathway(response.data.pathway);
        setSteps(response.data.steps || []);
      } catch (err) {
        console.error("Pathway map error:", err);
        setError("Unable to load this pathway map.");
      } finally {
        setLoading(false);
      }
    };

    fetchPathwayMap();
  }, [slug]);

  // Check whether this pathway is already saved
  useEffect(() => {
    const checkSavedPathway = async () => {
      if (!pathway?.id) return;

      try {
        const response = await api.get("/saved-options/");

        const savedOptions = response.data.saved_options || [];

        const alreadySaved = savedOptions.some(
          (item) => item.pathway_id === pathway.id
        );

        setIsSaved(alreadySaved);
      } catch (err) {
        console.error("Unable to check saved pathway:", err);
      }
    };

    checkSavedPathway();
  }, [pathway?.id]);

  // Save pathway
  const handleSavePathway = async () => {
    if (!pathway?.id || saving || isSaved) return;

    try {
      setSaving(true);
      setSaveMessage("");

      await api.post("/saved-options/", {
        pathway_id: pathway.id,
        notes: null,
      });

      setIsSaved(true);
      setSaveMessage("Pathway saved successfully!");
    } catch (err) {
      console.error("Save pathway error:", err);

      if (err.response?.status === 401) {
        setSaveMessage("Please log in to save this pathway.");
      } else if (err.response?.status === 409) {
        setIsSaved(true);
        setSaveMessage("This pathway is already saved.");
      } else {
        setSaveMessage(
          err.response?.data?.detail || "Unable to save this pathway."
        );
      }
    } finally {
      setSaving(false);
    }
  };

  const nodes = useMemo(() => {
    return steps.map((step, index) => ({
      id: step.id,
      type: "pathwayNode",
      position: {
        x: 80 + index * 300,
        y: 180,
      },
      data: {
        label: step.title,
        description: step.description || "Explore this step.",
        type: step.step_type || "Pathway Step",
        isStart: index === 0,
        step,
      },
    }));
  }, [steps]);

  const edges = useMemo(() => {
    return steps.slice(0, -1).map((step, index) => ({
      id: `edge-${step.id}-${steps[index + 1].id}`,
      source: step.id,
      target: steps[index + 1].id,
      type: "smoothstep",
      animated: true,
      style: {
        stroke: "#ff8a3d",
        strokeWidth: 3,
      },
    }));
  }, [steps]);

  if (loading) {
    return (
      <div className="pathway-map-loading">
        <LoaderCircle size={32} className="map-spinner" />
        <p>Building your pathway map...</p>
      </div>
    );
  }

  if (error) {
    return <div className="pathway-map-error">{error}</div>;
  }

  return (
    <div className="pathway-map-page">
      <div className="pathway-map-header">
        <div>
          <Link to="/explore-pathways" className="map-back-link">
            <ArrowLeft size={17} /> Back to Pathways
          </Link>

          <h1>{pathway?.title || "Pathway Map"}</h1>

          <p>
            Follow your journey step by step and explore your next
            opportunities.
          </p>

          <button
            className={`pathway-save-button ${isSaved ? "saved" : ""}`}
            onClick={handleSavePathway}
            disabled={saving || isSaved}
          >
            {saving ? (
              <LoaderCircle size={17} className="map-spinner" />
            ) : isSaved ? (
              <Check size={17} />
            ) : (
              <Bookmark size={17} />
            )}

            {saving
              ? "Saving..."
              : isSaved
                ? "Saved"
                : "Save Pathway"}
          </button>

          {saveMessage && (
            <p className="pathway-save-message">{saveMessage}</p>
          )}
        </div>

        <div className="map-header-icon">
          <GraduationCap size={45} />
        </div>
      </div>

      <div className="map-information">
        <div>
          <span className="map-dot"></span>
          <span>Starting point</span>
        </div>

        <div>
          <span className="map-line"></span>
          <span>Next step</span>
        </div>

        <div>
          <Info size={16} />
          <span>Click a step for details</span>
        </div>
      </div>

      <div className="pathway-flow-container">
        {steps.length > 0 ? (
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            fitView
            fitViewOptions={{ padding: 0.2 }}
            onNodeClick={(_, node) => setSelectedStep(node.data.step)}
          >
            <Background color="#26304a" gap={22} size={1} />
            <Controls />
            <MiniMap
              nodeColor="#ff8a3d"
              maskColor="rgba(5, 10, 25, 0.7)"
            />
          </ReactFlow>
        ) : (
          <div className="map-no-steps">
            <BookOpen size={35} />
            <h3>No pathway steps available</h3>
            <p>This pathway has not been populated yet.</p>
          </div>
        )}
      </div>

      {selectedStep && (
        <div className="step-details-panel">
          <div>
            <span className="step-details-label">
              SELECTED PATHWAY STEP
            </span>

            <h2>{selectedStep.title}</h2>

            <p>
              {selectedStep.description ||
                "No additional description is available."}
            </p>

            <span className="step-type-badge">
              {selectedStep.step_type || "Pathway Step"}
            </span>
          </div>

          <button onClick={() => setSelectedStep(null)}>
            Close
          </button>
        </div>
      )}
    </div>
  );
}

export default PathwayMap;