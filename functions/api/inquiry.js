const MAX_BODY_BYTES = 32 * 1024;
const MAX_LENGTHS = {
  company: 160,
  contact: 120,
  email: 254,
  country: 100,
  message: 4000,
};
const ALLOWED_PRODUCTS = new Set(["Perfumes", "Coffee", "Natural Oils", "Other"]);
const EMAIL_PATTERN = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;
const FROM_ADDRESS = "MERIDIAN WORLD <inquiry@send.meridian-world.net>";

function jsonResponse(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store",
    },
  });
}

async function readLimitedBody(request) {
  const reader = request.body?.getReader();
  if (!reader) {
    return "";
  }

  const chunks = [];
  let totalBytes = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      break;
    }

    totalBytes += value.byteLength;
    if (totalBytes > MAX_BODY_BYTES) {
      await reader.cancel();
      return null;
    }
    chunks.push(value);
  }

  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }

  return new TextDecoder("utf-8", { fatal: true }).decode(body);
}

function validateInquiry(data) {
  if (!data || typeof data !== "object" || Array.isArray(data)) {
    return null;
  }

  const fields = {};
  for (const [name, maxLength] of Object.entries(MAX_LENGTHS)) {
    if (typeof data[name] !== "string") {
      return null;
    }
    fields[name] = data[name].trim();
    if (!fields[name] || fields[name].length > maxLength) {
      return null;
    }
  }

  if (fields.company.length < 2 || fields.contact.length < 2 || fields.message.length < 10) {
    return null;
  }
  if (!EMAIL_PATTERN.test(fields.email) || !ALLOWED_PRODUCTS.has(data.product)) {
    return null;
  }

  fields.product = data.product;
  return fields;
}

export async function onRequestPost({ request, env }) {
  const originHeader = request.headers.get("Origin");
  if (!originHeader) {
    return jsonResponse(403, { success: false, message: "Request origin was rejected." });
  }

  let origin;
  try {
    origin = new URL(originHeader).origin;
  } catch {
    return jsonResponse(403, { success: false, message: "Request origin was rejected." });
  }
  if (origin !== new URL(request.url).origin) {
    return jsonResponse(403, { success: false, message: "Request origin was rejected." });
  }

  if (request.headers.get("Content-Type")?.split(";", 1)[0].trim().toLowerCase() !== "application/json") {
    return jsonResponse(415, { success: false, message: "Submit the inquiry as JSON." });
  }

  const contentLength = Number(request.headers.get("Content-Length"));
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    return jsonResponse(413, { success: false, message: "Inquiry is too large." });
  }

  let bodyText;
  try {
    bodyText = await readLimitedBody(request);
  } catch (error) {
    console.error("Could not read inquiry request body.", error);
    return jsonResponse(400, { success: false, message: "Invalid request body." });
  }
  if (bodyText === null) {
    return jsonResponse(413, { success: false, message: "Inquiry is too large." });
  }

  let data;
  try {
    data = JSON.parse(bodyText);
  } catch {
    return jsonResponse(400, { success: false, message: "Invalid request body." });
  }

  if (typeof data.website !== "string" || data.website.trim() !== "") {
    return jsonResponse(400, { success: false, message: "Invalid inquiry." });
  }

  const inquiry = validateInquiry(data);
  if (!inquiry) {
    return jsonResponse(400, { success: false, message: "Please provide valid inquiry details." });
  }

  const apiKey = env.RESEND_API_KEY;
  const recipient = env.INQUIRY_TO_EMAIL;
  if (!apiKey || !recipient || !EMAIL_PATTERN.test(recipient)) {
    console.error("Inquiry email configuration is missing or invalid.");
    return jsonResponse(500, { success: false, message: "Inquiry email is not configured." });
  }

  const text = [
    "A new business inquiry was submitted through the Meridian World website.",
    "",
    `Company: ${inquiry.company}`,
    `Contact person: ${inquiry.contact}`,
    `Business email: ${inquiry.email}`,
    `Country: ${inquiry.country}`,
    `Product of interest: ${inquiry.product}`,
    "",
    "Inquiry details:",
    inquiry.message,
  ].join("\n");

  let resendResponse;
  try {
    resendResponse = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: FROM_ADDRESS,
        to: [recipient],
        reply_to: inquiry.email,
        subject: "New business inquiry - Meridian World",
        text,
      }),
    });
  } catch (error) {
    console.error("Resend request failed.", error);
    return jsonResponse(502, { success: false, message: "Email delivery is temporarily unavailable." });
  }

  if (!resendResponse.ok) {
    console.error("Resend rejected an inquiry email.", { status: resendResponse.status });
    return jsonResponse(502, { success: false, message: "Email delivery is temporarily unavailable." });
  }

  return jsonResponse(200, { success: true });
}
