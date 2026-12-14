const express = require("express");
const cors = require("cors");
const serverless = require("serverless-http");

const app = express();

app.use(cors());
app.use(express.json());

app.get(["/", "/api"], (req, res) => {
  res.json({ status: "ok", service: "bok-lab-backend" });
});

app.post("/api/request-otp", (req, res) => {
  const { channel, accountOrUser, requestedAt } = req.body || {};

  if (!channel || !accountOrUser) {
    return res.status(400).json({
      status: "error",
      message: "يرجى إرسال القناة واسم المستخدم أو رقم الحساب"
    });
  }

  console.log("OTP request received:", {
    channel,
    accountOrUser,
    requestedAt: requestedAt || new Date().toISOString()
  });

  return res.status(200).json({
    status: "ok",
    message: "تم استلام طلب كود التحقق بنجاح على الخادم",
    receivedData: {
      channel,
      accountOrUser,
      requestedAt: requestedAt || new Date().toISOString()
    }
  });
});

module.exports.handler = serverless(app);
