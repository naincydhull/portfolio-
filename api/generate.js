var SUPABASE_URL = 'https://jgieoxivnciypxxlnzuj.supabase.co';
var SUPABASE_ANON_KEY = 'sb_publishable_BvfyK8tvgNv_iPEokPJJmA_Fmy3iyN7';
var ALLOWED_MODELS = ['openai/gpt-oss-120b', 'llama-3.3-70b-versatile'];

function respond(res, status, code, message) {
  res.status(status).json({ error: { code: code, message: message } });
}

module.exports = async function (req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return respond(res, 405, 'method_not_allowed', 'Only POST requests are supported.');
  }

  var auth = String(req.headers.authorization || '');
  var token = auth.match(/^Bearer\s+(.+)$/i);
  if (!token) return respond(res, 401, 'unauthorized', 'Admin login required.');

  try {
    var session = await fetch(SUPABASE_URL + '/auth/v1/user', {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: 'Bearer ' + token[1]
      }
    });
    if (!session.ok) return respond(res, 401, 'unauthorized', 'Admin login expired. Please log in again.');
    var user = await session.json();
    var adminEmail = String(process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    if (!adminEmail) return respond(res, 503, 'missing_admin_email', 'Set ADMIN_EMAIL to the Supabase admin login email.');
    if (!user || String(user.email || '').trim().toLowerCase() !== adminEmail) {
      return respond(res, 403, 'forbidden', 'This account is not allowed to use the Blog Agent.');
    }
  } catch (error) {
    return respond(res, 503, 'auth_unavailable', 'Could not verify admin login. Please try again.');
  }

  var apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) return respond(res, 503, 'missing_server_key', 'Vercel Environment Variable GROQ_API_KEY is not set.');

  var body = req.body;
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch (error) { body = null; }
  }
  if (!body || !Array.isArray(body.messages) || !body.messages.length) {
    return respond(res, 400, 'invalid_request', 'AI request messages are missing.');
  }

  var totalChars = 0;
  for (var i = 0; i < body.messages.length; i++) {
    var message = body.messages[i];
    if (!message || ['system', 'user', 'assistant'].indexOf(message.role) < 0 ||
        typeof message.content !== 'string') {
      return respond(res, 400, 'invalid_request', 'AI request contains an invalid message.');
    }
    totalChars += message.content.length;
  }
  if (body.messages.length > 12 || totalChars > 100000) {
    return respond(res, 413, 'request_too_large', 'AI request is too large.');
  }

  var model = String(body.model || 'openai/gpt-oss-120b');
  if (ALLOWED_MODELS.indexOf(model) < 0) {
    return respond(res, 400, 'invalid_model', 'Choose one of the supported Groq models.');
  }

  var payload = {
    model: model,
    messages: body.messages,
    temperature: typeof body.temperature === 'number' ? Math.min(1, Math.max(0, body.temperature)) : 0.7,
    max_tokens: Math.min(12000, Math.max(256, Number(body.max_tokens) || 12000)),
    response_format: { type: 'json_object' }
  };

  try {
    var response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + apiKey
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(55000)
    });
    var result = await response.json();
    return res.status(response.status).json(result);
  } catch (error) {
    if (error && error.name === 'TimeoutError') {
      return respond(res, 504, 'timeout', 'AI response timed out. Please try again.');
    }
    return respond(res, 502, 'upstream_unavailable', 'Could not reach Groq. Check your connection and try again.');
  }
};

module.exports.config = {
  api: { bodyParser: { sizeLimit: '1mb' } },
  maxDuration: 60
};
