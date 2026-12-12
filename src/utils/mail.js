import Mailgen from "mailgen";
import nodemailer from "nodemailer";
import { ApiError } from "../utils/api-error.js"

const sendEmail = async (options) => {
  // 1. Mail generator
  const mailGenerator = new Mailgen({
    theme: "default",
    product: {
      name: "Project Camp Backend",
      link: "https://projectcampbackend.com"
    }
  })

  // 2. Generate email content
  const emailText = mailGenerator.generatePlaintext(options.mailgenContent);
  const emailHtml = mailGenerator.generate(options.mailgenContent);

  // 3. Transporter
  const transporter = nodemailer.createTransport({
    host: process.env.MAILTRAP_SMTP_HOST,
    port: Number(process.env.MAILTRAP_SMTP_PORT),
    auth: {
      user: process.env.MAILTRAP_SMTP_USER,
      pass: process.env.MAILTRAP_SMTP_PASS
    }
  })

  // 4. Mail options
  const mail = {
    from: process.env.MAIL_FROM || "info@projectcampbackend.com",
    to: options.email,
    subject: options.subject,
    text: emailText,
    html: emailHtml,
  }

  // 5. Send
  try {
    await transporter.sendMail(mail)
  } catch (error) {
    console.error(`Email Verification failed. Check your MAILTRAP credentials in .env. Error: ${error}`);
    throw new ApiError(500, "Failed to Send Email.")
  }
}

const emailVerificationMailgenContent = (username, verificationUrl) => {
  return {
    body: {
      name: username,
      intro: "Welcome to our app! we are excited to have you on board.",
      action: {
        instructions: "To verify your email please click on the following button",
        button: {
          color: "#0064b7",
          text: "Verify the Email",
          link: verificationUrl
        }
      },
      outro: "Need help, or have any question? Just reply to this email, We'd love to help."
    }
  }
}

const forgotPasswordMailgenContent = (username, passwordResetUrl) => {
  return {
    body: {
      name: username,
      intro: "We got a request to rest the password of your account.",
      action: {
        instructions: "To reset your password click on the following button or link",
        button: {
          color: "#0064b7",
          text: "Reset the Password",
          link: passwordResetUrl
        }
      },
      outro: "Need help, or have any question? Just reply to this email, We'd love to help."
    }
  }
}

export { emailVerificationMailgenContent, forgotPasswordMailgenContent, sendEmail }