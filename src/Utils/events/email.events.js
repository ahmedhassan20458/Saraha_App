import { EventEmitter } from "node:events";
import { template } from "../email/generateHTML.js";
import { emailSubject, sendEmail } from "../email/email.utils.js";

export const emailEvents = new EventEmitter();

emailEvents.on("confirmEmail", async (data) => {
  // const strigOtp = otp.toString();
  try {
    await sendEmail({
      to: data.to,
      subject: emailSubject.confirmEmail,
      html: template(data.otp, data.username, emailSubject.confirmEmail),
    });
  } catch (error) {
    console.log("Error Sending Email", error);
  }
});

emailEvents.on("forgetPassword", async (data) => {
  // const strigOtp = otp.toString();
  try {
    await sendEmail({
      to: data.to,
      subject: emailSubject.resetPassword,
      html: template(data.otp, data.username, emailSubject.resetPassword),
    });
  } catch (error) {
    console.log("Error Sending Email", error);
  }
});
