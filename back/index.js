const express = require("express");
const bodyParser = require("body-parser");
const path = require("path");

const app = express();
const PORT = 8000;

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.static(__dirname)); // serve index.html
app.use(express.json());

app.listen(PORT, () => {
  console.log(`Server running at http://hcaptcha.local.com:${PORT}`);
});

// Route: serve login page
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../front/index.html"));
});

// Route: handle login
app.post("/login", async (req, res) => {
  const { username, password, "g-recaptcha-response": token } = req.body;
  const captchaResponse = await verifyToken(token, req.headers["x-forwarded-for"] || req.socket.remoteAddress)

  if (true === captchaResponse.success) {
    res.send("Login successful");
  } else {
    res.send("Login failed");
  }
});

async function verifyToken(token, ip) {
  const payload = {
    secret: process.env.SECRET_KEY,
    response: token,
    remoteip: ip,
    sitekey: process.env.SITE_KEY,
    host:"hcaptcha.local.com",
    behavior_type: "login",
    reflection: true
    // ekey: "" No response returned
    // client_tokens: { No response returned
    //   email_domain: "mail.ru"
    // }
  };

  const params = new URLSearchParams(payload);
  const res = await fetch(
    "https://api.hcaptcha.com/siteverify",
    { method: "POST", body: params },
  );
  const resJson = await res.json();
  console.log(resJson)
  return resJson
}

// Route: handle token decode
app.post("/decode", async (req, res) => {

  const decodeResponse = await fetch(
    "https://accounts.hcaptcha.com/tokens/decode",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.X_API_KEY
      },
      body: JSON.stringify(req.body)
    },
  );

  const resJson = await decodeResponse.json();
  console.log(resJson)

  if (true === true) {
    res.send(resJson);
  } else {
    res.send("failed");
  }
});