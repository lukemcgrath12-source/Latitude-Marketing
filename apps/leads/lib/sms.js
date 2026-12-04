// Texts through Latitude's Mobile Message account. Does nothing until these env vars are set:
// MOBILE_MESSAGE_USERNAME, MOBILE_MESSAGE_PASSWORD, MOBILE_MESSAGE_SENDER
const crypto = require('crypto');

async function sendSMS(messages, ref) {
  const { MOBILE_MESSAGE_USERNAME: u, MOBILE_MESSAGE_PASSWORD: p, MOBILE_MESSAGE_SENDER: sender } = process.env;
  if (!u || !p || !sender || !messages.length) return { sent: 0, skipped: !u || !p || !sender ? 'not configured' : 'nothing to send' };
  const key = crypto.createHash('sha256').update(ref).digest('hex');
  const uuid = [key.slice(0, 8), key.slice(8, 12), '4' + key.slice(13, 16), '8' + key.slice(17, 20), key.slice(20, 32)].join('-');
  try {
    const r = await fetch('https://api.mobilemessage.com.au/v1/messages', {
      method: 'POST',
      headers: { Authorization: 'Basic ' + Buffer.from(u + ':' + p).toString('base64'), 'Content-Type': 'application/json', 'Idempotency-Key': uuid },
      body: JSON.stringify({ messages: messages.map(m => ({ sender, ...m })) }),
    });
    if (!r.ok) console.error('SMS failed', r.status, (await r.text()).slice(0, 300));
    return { sent: r.ok ? messages.length : 0 };
  } catch (e) {
    console.error('SMS error', e && e.message);
    return { sent: 0 };
  }
}
module.exports = { sendSMS };
