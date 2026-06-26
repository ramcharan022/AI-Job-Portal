import nodemailer from 'nodemailer';

const getTransporter = () => {
  const host = process.env.EMAIL_HOST;
  const port = process.env.EMAIL_PORT;
  const user = process.env.EMAIL_USER;
  const pass = process.env.EMAIL_PASS;

  if (user && pass && user !== 'your_email@gmail.com') {
    return nodemailer.createTransport({
      host: host || 'smtp.gmail.com',
      port: parseInt(port) || 587,
      secure: parseInt(port) === 465,
      auth: {
        user,
        pass,
      },
    });
  }
  return null;
};

export const sendEmail = async ({ to, subject, html }) => {
  const transporter = getTransporter();

  if (transporter) {
    try {
      const mailOptions = {
        from: `"AI Career Portal" <${process.env.EMAIL_USER}>`,
        to,
        subject,
        html,
      };

      const info = await transporter.sendMail(mailOptions);
      console.log(`Email successfully sent: ${info.messageId}`);
      return true;
    } catch (error) {
      console.error('Nodemailer Error sending email:', error);
      return false;
    }
  } else {
    console.log(`[MOCK EMAIL SENT]
To: ${to}
Subject: ${subject}
Content: ${html.replace(/<[^>]*>/g, ' ').substring(0, 300)}...
--------------------------------------------------`);
    return true;
  }
};

export const sendInterviewInvite = async (candidateEmail, candidateName, jobTitle, dateTime, link) => {
  const subject = `Interview Scheduled - ${jobTitle}`;
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
      <h2>Hello ${candidateName},</h2>
      <p>We are pleased to invite you for an interview for the position of <strong>${jobTitle}</strong>.</p>
      <p><strong>Date & Time:</strong> ${new Date(dateTime).toLocaleString()}</p>
      ${link ? `<p><strong>Interview Link:</strong> <a href="${link}" target="_blank">${link}</a></p>` : ''}
      <p>Please log in to the portal to view candidate materials or practice with our mock interview simulation prep panel.</p>
      <br/>
      <p>Best regards,</p>
      <p>Recruitment Team</p>
    </div>
  `;
  return await sendEmail({ to: candidateEmail, subject, html });
};

export const sendApplicationUpdate = async (candidateEmail, candidateName, jobTitle, status) => {
  const subject = `Application Status Update - ${jobTitle}`;
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
      <h2>Hello ${candidateName},</h2>
      <p>We want to update you that your application status for the role of <strong>${jobTitle}</strong> has been updated to: <span style="font-weight: bold; text-transform: uppercase;">${status}</span>.</p>
      <p>Log in to the portal to view full feedback and potential next steps.</p>
      <br/>
      <p>Best regards,</p>
      <p>Recruitment Team</p>
    </div>
  `;
  return await sendEmail({ to: candidateEmail, subject, html });
};

export const sendShortlistEmail = async (candidateEmail, candidateName, jobTitle) => {
  const subject = `Congratulations! You've been Shortlisted - ${jobTitle}`;
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
      <h2>Congratulations ${candidateName}!</h2>
      <p>We have reviewed your profile and matched qualifications with our requirements for <strong>${jobTitle}</strong>.</p>
      <p>Our recruitment team has shortlisted your application. We will reach out shortly to coordinate next steps.</p>
      <br/>
      <p>Best regards,</p>
      <p>Recruitment Team</p>
    </div>
  `;
  return await sendEmail({ to: candidateEmail, subject, html });
};

export const sendRejectionEmail = async (candidateEmail, candidateName, jobTitle) => {
  const subject = `Application Update - ${jobTitle}`;
  const html = `
    <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
      <h2>Hello ${candidateName},</h2>
      <p>Thank you for your interest in the <strong>${jobTitle}</strong> position. After careful review, we regret to inform you that we will not be moving forward with your application at this time.</p>
      <p>We appreciate the time you took to apply and encourage you to review our Skill Gap Analysis tool on your dashboard to see suggestions for leveling up qualifications.</p>
      <br/>
      <p>Best regards,</p>
      <p>Recruitment Team</p>
    </div>
  `;
  return await sendEmail({ to: candidateEmail, subject, html });
};
