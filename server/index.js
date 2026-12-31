const path = require('path');
const express = require('express');
const { sendToSupport } = require('./support');

const app = express();
const PORT = process.env.PORT || 3000;
const MIN_FILL_TIME = 3000; // milliseconds

app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, '..', 'public'), { extensions: ['html'] }));

// Bots fill in the hidden website field, or submit faster than a person can type.
function isSpam(body) {
  const tooFast = !(Number(body.fillTime) >= MIN_FILL_TIME);
  return Boolean(body.website) || tooFast;
}

app.post('/contact', (req, res) => {
  // Send the normal success response so bots don't know they were caught.
  if (isSpam(req.body)) {
    return res.json({ ok: true });
  }

  const name = (req.body.name || '').trim();
  const email = (req.body.email || '').trim();
  const message = (req.body.message || '').trim();

  if (!name || !email || !message) {
    return res.status(400).json({ ok: false, error: 'Please fill in your name, email and message.' });
  }

  sendToSupport({ name, email, message });
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Calico Media site running at http://localhost:${PORT}`);
});
