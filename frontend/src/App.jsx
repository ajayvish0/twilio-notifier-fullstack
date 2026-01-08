import React, { useState, useEffect, useCallback } from "react";
import axios from "axios";
import CallForm from "./components/CallForm";
import CallPopup from "./components/CallPopup";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL;

const FINAL_STATUSES = [
  "completed",
  "cancelled_by_user",
  "no-answer",
  "busy",
  "failed",
];
const initialState = {
  sid: null,
  to: "",
  status: "idle", // idle, ringing, in-progress
  message: "",
};
const App = () => {
  const [logs, setLogs] = useState([]);
  const [error, setError] = useState(null);

  const [callState, setCallState] = useState(initialState);

  const fetchLogs = useCallback(async () => {
    try {
      const res = await axios.get(`${API_URL}/api/call/logs`);
      setLogs(Array.isArray(res.data) ? res.data : []);
      setError(null);

      if (callState.sid) {
        const updatedCall = res.data.find((c) => c.sid === callState.sid);
        if (updatedCall) {
          if (FINAL_STATUSES.includes(updatedCall.status)) {
            setCallState({
              sid: null,
              to: "",
              status: "idle",
              message: "",
            });
          } else {
            setCallState((prev) => ({ ...prev, status: updatedCall.status }));
          }
        }
      }
    } catch (err) {
      console.error(err);
      setError("Failed to load call logs");
    }
  }, [callState.sid]);

  useEffect(() => {
    const interval = setInterval(fetchLogs, 2000);
    return () => clearInterval(interval);
  }, [fetchLogs]);

  const handleEndCall = async () => {
    if (!callState.sid) return;

    try {
      await axios.post(`${API_URL}/api/call/end`, { sid: callState.sid });
      // Reset callState immediately
      setCallState({
        sid: null,
        to: "",
        status: "idle",
        message: "",
      });
      fetchLogs();
    } catch (err) {
      console.error(err);
      setCallState((prev) => ({
        ...prev,
        message: "❌ Failed to end call",
      }));
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex justify-center p-6">
      <div className="w-full max-w-3xl bg-white shadow-lg rounded-xl p-6 space-y-6">
        <h1 className="text-3xl font-bold text-center text-gray-800">
          📞 Twilio MERN Calling App
        </h1>

        {/* Call Form */}
        <CallForm callState={callState} setCallState={setCallState} />

        {/* Call Logs */}
        <div>
          <h2 className="text-xl font-semibold text-gray-700 mb-3">
            Call Logs
          </h2>

          {error && (
            <p className="text-red-600 bg-red-100 p-2 rounded">{error}</p>
          )}

          <ul className="divide-y divide-gray-200">
            {logs.length === 0 && !error && (
              <li className="text-gray-500 py-3">No call logs yet.</li>
            )}

            {logs.map((log) => (
              <li
                key={log._id ?? `${log.from}-${log.to}-${log.timestamp}`}
                className="py-3 text-sm text-gray-700"
              >
                <span className="font-medium">From:</span> {log.from}{" "}
                <span className="font-medium">To:</span> {log.to}{" "}
                <span className="font-medium">Status:</span>{" "}
                <span
                  className={`font-semibold ${
                    log.status === "completed"
                      ? "text-green-600"
                      : log.status === "in-progress"
                      ? "text-blue-600"
                      : log.status === "ringing"
                      ? "text-yellow-600"
                      : [
                          "cancelled_by_user",
                          "no-answer",
                          "busy",
                          "failed",
                        ].includes(log.status)
                      ? "text-red-600"
                      : "text-gray-600"
                  }`}
                >
                  {log.status}
                </span>{" "}
                <span className="text-gray-500 block">
                  {log.timestamp
                    ? new Date(log.timestamp).toLocaleString()
                    : "N/A"}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Active Call Popup */}
        {callState.sid && callState.status !== "idle" && (
          <CallPopup callState={callState} onEndCall={handleEndCall} />
        )}
      </div>
    </div>
  );
};

export default App;
