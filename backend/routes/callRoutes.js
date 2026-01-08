const express = require("express");
const router = express.Router();
const twilio = require("twilio");
const CallLog = require("../models/CallLog");

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const url = process.env.CLOUDFLARE_TUNNEL_API;

const twilioClient = twilio(accountSid, authToken);

router.post("/make", async (req, res) => {
  const { to } = req.body;
  if (!to) return res.status(400).json({ msg: "Phone number required" });

  try {
    const call = await twilioClient.calls.create({
      url: `${url}/api/call/receive`,
      to,
      from: process.env.TWILIO_PHONE_NUMBER,
      statusCallback: `${url}/api/call/status`,
      statusCallbackEvent: ["initiated", "ringing", "answered", "completed"],
      statusCallbackMethod: "POST",
    });

    const log = new CallLog({
      sid: call.sid,
      from: process.env.TWILIO_PHONE_NUMBER,
      to,
      status: "initiated",
    });
    await log.save();

    res.json({ sid: call.sid, msg: "Call initiated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Failed to initiate call" });
  }
});

router.post("/receive", (req, res) => {
  const VoiceResponse = twilio.twiml.VoiceResponse;
  const twiml = new VoiceResponse();

  twiml.say(
    {
      voice: "alice",
    },
    "Hello! This is a basic Twilio inbound call response. Thanks for calling!"
  );

  res.type("text/xml");
  res.send(twiml.toString());
});
router.post("/status", async (req, res) => {
  const { CallSid, CallStatus } = req.body;

  await CallLog.findOneAndUpdate({ sid: CallSid }, { status: CallStatus });

  res.sendStatus(200);
});
router.post("/end", async (req, res) => {
  const { sid } = req.body;
  if (!sid) return res.status(400).json({ msg: "Call SID required" });

  try {
    await twilioClient.calls(sid).update({ status: "completed" });

    await CallLog.findOneAndUpdate({ sid }, { status: "cancelled_by_user" });

    res.json({ msg: "Call ended by user" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ msg: "Failed to end call" });
  }
});

router.get("/logs", async (req, res) => {
  try {
    const logs = await CallLog.find().sort({ timestamp: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ msg: "Failed to fetch logs" });
  }
});

module.exports = router;
