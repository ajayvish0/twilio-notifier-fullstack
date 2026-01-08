import React, { useEffect, useState } from "react";
import axios from "axios";

const CallPopup = ({ callState, onEndCall }) => {
  const [status, setStatus] = useState(callState.status);

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const res = await axios.get(
          `${import.meta.env.VITE_API_URL}/api/call/logs`
        );
        const updatedCall = res.data.find((c) => c.sid === callState.sid);
        if (updatedCall) setStatus(updatedCall.status);
      } catch (err) {
        console.error(err);
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [callState.sid]);

  return (
    <div className="fixed bottom-6 right-6 w-64 bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden z-50">
      <div className="bg-blue-600 p-3 text-center text-white font-semibold text-lg">
        📞 Calling
      </div>

      <div className="p-4 flex flex-col items-center space-y-2">
        <div className="text-gray-700 font-bold text-md">{callState.to}</div>

        <div
          className={`text-sm font-semibold ${
            status === "completed"
              ? "text-green-600"
              : status === "in-progress"
              ? "text-blue-600"
              : status === "ringing"
              ? "text-yellow-600"
              : status === "cancelled_by_user"
              ? "text-red-600"
              : "text-gray-600"
          }`}
        >
          {status === "ringing" && "Ringing…"}
          {status === "in-progress" && "Call in Progress"}
          {status === "completed" && "Call Ended"}
          {status === "cancelled_by_user" && "Call Cancelled"}
        </div>

        {status !== "completed" && status !== "cancelled_by_user" && (
          <button
            onClick={onEndCall}
            className="mt-4 w-16 h-16 rounded-full bg-red-600 flex items-center justify-center text-white text-xl shadow-lg hover:bg-red-700 transition"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
};

export default CallPopup;
