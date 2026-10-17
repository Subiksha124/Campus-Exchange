/**
 * Brevo Transactional Email Service for CampusExchange
 * Endpoint: POST https://api.brevo.com/v3/smtp/email
 *
 * All credentials remain securely on the backend.
 * Never logs secrets, OTPs, or API keys.
 */

export const sendVerificationOtpEmail = async ({
  toEmail,
  toName = "Student",
  otp,
  expiryMinutes = 10,
}) => {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "CampusExchange";

  if (!apiKey || !senderEmail) {
    const error = new Error(
      "Email service is not configured. Missing BREVO_API_KEY or BREVO_SENDER_EMAIL in server environment."
    );
    error.status = 500;
    error.isConfigError = true;
    throw error;
  }

  const subject = "CampusExchange - Verify your university email";

  const textContent = `Hello ${toName},\n\nYour CampusExchange verification code is: ${otp}\n\nThis code will expire in ${expiryMinutes} minutes and is valid for a single use.\n\nIf you did not request this code, please safely ignore this email.\n\nImportant Notice: University email verification confirms access to an authorized institutional email domain and does not independently prove current student enrollment.\n\nBest regards,\nCampusExchange Team`;

  const htmlContent = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <style>
        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
          background-color: #f7f9fa;
          margin: 0;
          padding: 24px 12px;
          color: #222;
        }
        .container {
          max-width: 520px;
          margin: 0 auto;
          background: #ffffff;
          border-radius: 10px;
          border: 1px solid #e1e4e8;
          padding: 32px 28px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.05);
        }
        .header {
          margin-bottom: 24px;
          border-bottom: 2px solid #f0fdf4;
          padding-bottom: 16px;
        }
        .logo {
          font-size: 26px;
          font-weight: 700;
          color: #013914;
          text-decoration: none;
        }
        .logo span {
          color: #1dbf73;
        }
        .tagline {
          color: #6b7280;
          font-size: 13px;
          margin-top: 4px;
        }
        p {
          line-height: 1.6;
          color: #374151;
          font-size: 15px;
        }
        .otp-container {
          background-color: #f0fdf4;
          border: 2px dashed #1dbf73;
          border-radius: 8px;
          padding: 20px;
          text-align: center;
          margin: 24px 0;
        }
        .otp-label {
          font-size: 12px;
          text-transform: uppercase;
          letter-spacing: 1.5px;
          color: #047857;
          font-weight: 600;
          margin-bottom: 6px;
        }
        .otp-code {
          font-size: 34px;
          font-weight: 800;
          letter-spacing: 8px;
          color: #013914;
          font-family: 'Courier New', Courier, monospace;
        }
        .expiry {
          color: #be123c;
          font-weight: 600;
          font-size: 13px;
          text-align: center;
          margin-top: -12px;
          margin-bottom: 20px;
        }
        .footer-note {
          font-size: 12px;
          color: #6b7280;
          line-height: 1.5;
          margin-top: 28px;
          border-top: 1px solid #f3f4f6;
          padding-top: 16px;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="logo">CampusExchange<span>.</span></div>
          <div class="tagline">Student-to-Student Marketplace</div>
        </div>
        <p>Hello <strong>${toName}</strong>,</p>
        <p>Thank you for signing up for CampusExchange. Please enter the verification code below to confirm access to your university email address:</p>
        <div class="otp-container">
          <div class="otp-label">Your Verification Code</div>
          <div class="otp-code">${otp}</div>
        </div>
        <div class="expiry">This code will expire in ${expiryMinutes} minutes.</div>
        <p>This code is single-use only. If you did not create an account on CampusExchange, you can safely ignore this email.</p>
        <div class="footer-note">
          <strong>Institutional Notice:</strong> Email verification verifies access to an approved institutional email domain. It does not independently prove or guarantee current student enrollment.
        </div>
      </div>
    </body>
    </html>
  `;

  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        "api-key": apiKey,
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
      body: JSON.stringify({
        sender: {
          name: senderName,
          email: senderEmail,
        },
        to: [
          {
            email: toEmail,
            name: toName,
          },
        ],
        subject,
        htmlContent,
        textContent,
      }),
    });

    if (!response.ok) {
      let errorData;
      try {
        errorData = await response.json();
      } catch {
        errorData = { message: await response.text() };
      }

      // Handle common Brevo HTTP statuses: 401 Unauthorized, 400 Bad Request, 402 Payment Required
      const err = new Error(
        errorData.message || `Brevo delivery failed with status ${response.status}`
      );
      err.status = response.status === 401 ? 500 : 502;
      throw err;
    }

    return await response.json();
  } catch (err) {
    if (err.isConfigError) throw err;
    const sendErr = new Error(
      err.message || "Failed to deliver email through Brevo."
    );
    sendErr.status = err.status || 502;
    throw sendErr;
  }
};
