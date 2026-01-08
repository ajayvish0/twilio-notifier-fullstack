import React from "react";
import axios from "axios";

const CallForm = ({ callState, setCallState }) => {
  const handleCall = async () => {
    if (!callState.to) return;

    try {
      setCallState((prev) => ({ ...prev, status: "calling", message: "" }));

      const res = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/call/make`,
        { to: callState.to }
      );

      setCallState({
        sid: res.data.sid,
        to: callState.to,
        status: "ringing",
        message: `✅ Call initiated (SID: ${res.data.sid})`,
      });
    } catch (err) {
      console.error(err);
      setCallState((prev) => ({
        ...prev,
        status: "idle",
        message: "❌ Failed to initiate call",
      }));
    }
  };

  return (
    <div className="bg-gray-50 p-4 rounded-lg shadow-sm space-y-3">
      <input
        type="text"
        placeholder="Enter phone number (e.g. +1234567890)"
        value={callState.to}
        onChange={(e) =>
          setCallState((prev) => ({ ...prev, to: e.target.value }))
        }
        disabled={
          callState.status === "in-progress" || callState.status === "ringing"
        }
        className="w-full border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-200"
      />

      <button
        onClick={handleCall}
        disabled={
          !callState.to ||
          callState.status === "in-progress" ||
          callState.status === "ringing"
        }
        className="w-full bg-blue-600 text-white py-2 rounded hover:bg-blue-700 transition disabled:bg-gray-400"
      >
        {callState.status === "calling" || callState.status === "ringing"
          ? "Calling..."
          : "Make Call"}
      </button>

      {callState.message && (
        <p className="text-sm text-center text-gray-700">{callState.message}</p>
      )}
    </div>
  );
};

export default CallForm;
