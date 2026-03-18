// controllers/contactController.js

import sendEmail from "../utils/emailSender.js";
import {
  adminNotificationTemplate,
  userAutoReplyTemplate,
} from "../utils/emailTemplates.js";

export const submitContactForm = async (req, res) => {
  try {
    const { name, email, phone, subject, message, serviceType } = req.body;

    const adminEmail = process.env.ADMIN_EMAIL || "info@buecc.bi";
    res.status(200).json({ message: "Message sent successfully" });

    // Send notifications asynchronously so external email latency does not block HTTP response.
    Promise.allSettled([
      sendEmail(
        adminEmail,
        `📬 New Contact: ${subject}`,
        adminNotificationTemplate({
          name,
          email,
          phone,
          subject,
          message,
          serviceType,
        })
      ),
      sendEmail(
        email,
        "✅ We Received Your Message",
        userAutoReplyTemplate(name, false)
      ),
    ]).then((results) => {
      results.forEach((result) => {
        if (result.status === "rejected") {
          console.error("Contact notification email failed:", result.reason);
        }
      });
    });
  } catch (err) {
    console.error("Contact form error:", err.message);
    res
      .status(500)
      .json({ message: "Something went wrong", error: err.message });
  }
};
