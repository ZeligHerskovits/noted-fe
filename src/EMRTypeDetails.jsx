import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { environment } from "./environment";
import { getToken } from "./App";
import { ArrowLeftIcon, PaperClipIcon } from "@heroicons/react/24/outline";

const EMRTypeDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [emrType, setEmrType] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [instruction, setInstruction] = useState("");
  const [report, setReport] = useState("No Response generated yet.");
  const [loadingReport, setLoadingReport] = useState(false);
  const [reportError, setReportError] = useState("");
  const fileInputRef = React.useRef();
  const [originalInstruction, setOriginalInstruction] = useState("");
  const [savingInstruction, setSavingInstruction] = useState(false);
  const [saveError, setSaveError] = useState("");

  useEffect(() => {
    const fetchEmrType = async () => {
      setLoading(true);
      setError("");
      try {
        const response = await fetch(`${environment.apiUrl}/emr-types/${id}`, {
          headers: {
            Authorization: `Bearer ${getToken()}`,
          },
        });
        if (response.ok) {
          const data = await response.json();
          setEmrType(data);
          setInstruction(data.instructions || "");
          setOriginalInstruction(data.instructions || "");
        } else {
          setError("Failed to fetch EMR type");
        }
      } catch (err) {
        setError("Network error");
      } finally {
        setLoading(false);
      }
    };
    fetchEmrType();
  }, [id]);

  if (loading) {
    return <div className="text-center text-slate-500 py-12">Loading EMR type...</div>;
  }
  if (error) {
    return <div className="text-center text-red-500 py-12">{error}</div>;
  }
  if (!emrType) {
    return <div className="text-center text-slate-500 py-12">EMR type not found.</div>;
  }

  const handleGenerateResponse = async () => {
    setReportError("");
    setLoadingReport(true);
    try {
      const response = await fetch(`${environment.apiUrl}/ai/analyze-emr-file/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${getToken()}`,
        },
        body: JSON.stringify({ emr_type_id: id }),
      });
      if (response.ok) {
        const data = await response.json();
        setReport(data.result || "No result returned.");
      } else {
        const data = await response.json().catch(() => ({}));
        // Handle the error format from your backend: {"error": "error message"}
        setReportError(data.error || data.detail || "Failed to generate report.");
      }
    } catch (err) {
      setReportError("Network error");
    } finally {
      setLoadingReport(false);
    }
  };

  const handleSaveInstruction = async () => {
    setSavingInstruction(true);
    setSaveError("");
    try {
      const formData = new FormData();
      formData.append("instructions", instruction);
      
      const response = await fetch(`${environment.apiUrl}/emr-types/${id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${getToken()}`,
        },
        body: formData,
      });
      if (response.ok) {
        setOriginalInstruction(instruction);
      } else {
        const data = await response.json().catch(() => ({}));
        setSaveError(data.detail || "Failed to save instructions.");
      }
    } catch (err) {
      setSaveError("Network error");
    } finally {
      setSavingInstruction(false);
    }
  };

  return (
    <div className="flex flex-col md:flex-row w-full max-w-7xl mx-auto p-6 mt-6">
      <div className="flex-1 min-w-0">
        <button
          className="flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-6"
          onClick={() => navigate(-1)}
        >
          <ArrowLeftIcon className="w-5 h-5" /> Back
        </button>
        <h2 className="text-2xl font-bold text-slate-800 mb-4">EMR Type Details</h2>
        {/* Details row: Name, Session Type, Documentation Methods */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-2">
          <div>
            <div className="text-xs text-slate-500 font-semibold mb-1">Name</div>
            <div className="text-lg font-semibold text-slate-900">{emrType.name}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500 font-semibold mb-1">Session Type</div>
            <div className="text-base text-slate-800">{emrType.session_type || <span className="text-slate-400">—</span>}</div>
          </div>
          <div>
            <div className="text-xs text-slate-500 font-semibold mb-1">Documentation Methods</div>
            <div className="text-base text-slate-800 whitespace-pre-line">{emrType.documentation_methods || <span className="text-slate-400">—</span>}</div>
          </div>
        </div>
        {/* Files and timestamps row */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
          <div>
            <div className="text-xs text-slate-500 font-semibold mb-1">Files</div>
            {emrType.files && emrType.files.length > 0 ? (
              <div className="flex flex-col gap-2 mt-1">
                {emrType.files.map((file, idx) => (
                  <div key={idx} className="flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-2 rounded text-sm">
                    <PaperClipIcon className="w-4 h-4" />
                    <span className="truncate max-w-xs">{file.filename || file.name || `File ${idx + 1}`}</span>
                    {file.url && (
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="ml-2 underline text-blue-600 hover:text-blue-800"
                      >
                        Download
                      </a>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-slate-400 text-sm">No files</div>
            )}
          </div>
          <div className="flex gap-8 text-xs text-slate-500 mt-2 md:mt-0">
            <div>
              <span className="font-semibold">Created:</span> {emrType.created_at ? new Date(emrType.created_at).toLocaleString() : "—"}
            </div>
            <div>
              <span className="font-semibold">Updated:</span> {emrType.updated_at ? new Date(emrType.updated_at).toLocaleString() : "—"}
            </div>
          </div>
        </div>
        {/* Main content: Instruction only */}
        <div className="flex flex-col h-full max-w-2xl">
          <div className="flex items-center justify-between mb-2">
            <label className="block text-lg font-semibold text-slate-700">Instructions</label>
            <button
              className={`px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-base font-semibold w-fit ${savingInstruction || instruction === originalInstruction ? 'opacity-60 cursor-not-allowed pointer-events-none' : ''}`}
              onClick={savingInstruction || instruction === originalInstruction ? undefined : handleSaveInstruction}
              disabled={savingInstruction || instruction === originalInstruction}
            >
              {savingInstruction ? "Saving..." : "Save"}
            </button>
          </div>
          <textarea
            className="w-full h-64 border border-slate-300 px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 text-base text-slate-800 resize-none shadow-sm mb-4"
            placeholder="Type instructions for this EMR type..."
            value={instruction}
            onChange={e => setInstruction(e.target.value)}
          />
          {saveError && (
            <div className="text-red-600 text-sm mt-2">{saveError}</div>
          )}
        </div>
      </div>
      {/* Reports section OUTSIDE the main content box, on the far right, now in a box */}
      <div className="w-full md:w-96 flex flex-col ml-0 md:ml-12 mt-12 md:mt-0">
        <div className="flex items-center justify-between mb-2">
          <label className="block text-lg font-semibold text-slate-700">Response</label>
          <button
            className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-base font-semibold disabled:opacity-60 w-fit"
            onClick={handleGenerateResponse}
            disabled={loadingReport}
          >
            {loadingReport ? "Generating..." : "Generate Response"}
          </button>
        </div>
        <div className="flex flex-col border border-slate-300 rounded-lg p-4 h-full">
          <div className="flex-1 text-base text-slate-800 mb-4 min-h-[8rem] max-h-[600px] overflow-y-auto overflow-x-auto whitespace-pre-wrap break-words">
            {report}
          </div>
          {reportError && (
            <div className="text-red-600 text-sm mt-2">{reportError}</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EMRTypeDetails; 