type WelcomeEmailParams = {
  firstName: string;
};

export function welcomeEmailTemplate({
  firstName,
}: WelcomeEmailParams) {
  return {
    subject: "Welcome to PayNova 🎉",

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
            <h1 style="
              margin:0;
              font-size:30px;
              font-weight:800;
            ">
              PayNova
            </h1>

            <p style="
              margin:8px 0 0;
              opacity:0.9;
              font-size:14px;
            ">
              Your smarter financial platform
            </p>
          </div>

          <div style="padding:36px 32px;">

            <h2 style="
              margin:0 0 16px;
              color:#18221d;
              font-size:24px;
            ">
              Welcome, ${firstName}! 👋
            </h2>

            <p style="
              color:#647169;
              line-height:1.7;
              font-size:15px;
            ">
              Your PayNova account has been created successfully.
              We're excited to have you with us.
            </p>

            <div style="
              margin:24px 0;
              padding:20px;
              background:#eaf7ef;
              border-radius:16px;
              color:#168a45;
              font-weight:700;
            ">
              Your PayNova journey starts here.
            </div>

            <p style="
              color:#647169;
              line-height:1.7;
              font-size:15px;
            ">
              You can now access your wallet, manage your account,
              make payments, complete tasks and explore everything
              PayNova has to offer.
            </p>

          </div>

          <div style="
            padding:22px 32px;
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