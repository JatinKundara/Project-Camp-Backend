import Mailgen from "mailgen";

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

export { emailVerificationMailgenContent, forgotPasswordMailgenContent }