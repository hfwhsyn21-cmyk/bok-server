const express = require("express");
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// فحص سريع للتأكد أن الخادم يعمل
app.get("/", (req, res) => {
  res.json({ status: "ok", service: "bok-lab-backend" });
});

// استقبال طلب كود التحقق من الصفحة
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

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
