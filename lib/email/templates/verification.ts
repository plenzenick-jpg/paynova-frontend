type VerificationEmailParams = {
  firstName: string;
  verificationUrl: string;
};

export function verificationEmailTemplate({
  firstName,
  verificationUrl,
}: VerificationEmailParams) {
  return {
    subject: "Verify your PayNova email",

    html: `
      <div style="
        margin:0;
        padding:40px 20px;
        background:#f4f8f5;
        font-family:Arial,Helvetica,sans-serif;
      ">
        <div style="
          max-width:600px;
          margin:0 auto;
          background:#ffffff;
          border-radius:24px;
          overflow:hidden;
          border:1px solid #e4ece7;
        ">

          <div style="
            padding:32px;
            background:#168a45;
            color:#ffffff;
          ">
            <h1 style="margin:0;font-size:30px;">
              PayNova
            </h1>
          </div>

          <div style="padding:36px 32px;">

            <h2 style="
              margin:0 0 16px;
              color:#18221d;
            ">
              Verify your email
            </h2>

            <p style="
              color:#647169;
              line-height:1.7;
            ">
              Hi ${firstName}, please verify your email address
              to secure your PayNova account.
            </p>

            <div style="text-align:center;margin:32px 0;">
              <a
                href="${verificationUrl}"
                style="
                  display:inline-block;
                  padding:14px 24px;
                  background:#168a45;
                  color:#ffffff;
                  text-decoration:none;
                  border-radius:12px;
                  font-weight:700;
                "
              >
                Verify Email
              </a>
            </div>

            <p style="
              color:#89948d;
              font-size:13px;
              line-height:1.6;
            ">
              If you did not create a PayNova account, you can
              safely ignore this email.
            </p>

          </div>

          <div style="
            padding:22px;
            background:#f8faf9;
            color:#89948d;
            font-size:12px;
            text-align:center;
          ">
            © PayNova. All rights reserved.
          </div>

        </div>
      </div>
    `,
  };
}