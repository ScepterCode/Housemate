import { SESClient, SendEmailCommand } from '@aws-sdk/client-ses';

const sesClient = new SESClient({
  region: process.env.AWS_REGION || 'us-east-1',
});

const FROM_EMAIL = process.env.SES_FROM_EMAIL || 'noreply@housemate.com';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000';

export async function sendVerificationEmail(
  email: string,
  name: string,
  verificationToken: string
): Promise<void> {
  const verificationLink = `${FRONTEND_URL}/verify-email?token=${verificationToken}`;

  const params = {
    Source: FROM_EMAIL,
    Destination: {
      ToAddresses: [email],
    },
    Message: {
      Subject: {
        Data: 'Verify your Housemate account',
        Charset: 'UTF-8',
      },
      Body: {
        Html: {
          Data: `
            <!DOCTYPE html>
            <html>
              <head>
                <meta charset="UTF-8">
                <title>Verify Your Email</title>
              </head>
              <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                  <h2 style="color: #4A90E2;">Welcome to Housemate, ${name}!</h2>
                  <p>Thank you for registering. Please verify your email address to complete your account setup.</p>
                  <div style="margin: 30px 0;">
                    <a href="${verificationLink}" 
                       style="background-color: #4A90E2; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
                      Verify Email Address
                    </a>
                  </div>
                  <p style="color: #666; font-size: 14px;">
                    Or copy and paste this link into your browser:<br>
                    <a href="${verificationLink}" style="color: #4A90E2;">${verificationLink}</a>
                  </p>
                  <p style="color: #666; font-size: 14px;">
                    This link will expire in 24 hours.
                  </p>
                  <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                  <p style="color: #999; font-size: 12px;">
                    If you didn't create a Housemate account, please ignore this email.
                  </p>
                </div>
              </body>
            </html>
          `,
          Charset: 'UTF-8',
        },
        Text: {
          Data: `Welcome to Housemate, ${name}!\n\nPlease verify your email address by clicking the link below:\n\n${verificationLink}\n\nThis link will expire in 24 hours.\n\nIf you didn't create a Housemate account, please ignore this email.`,
          Charset: 'UTF-8',
        },
      },
    },
  };

  try {
    const command = new SendEmailCommand(params);
    await sesClient.send(command);
    console.log(`Verification email sent to ${email}`);
  } catch (error) {
    console.error('Error sending verification email:', error);
    // In development, log the verification link instead of failing
    if (process.env.NODE_ENV === 'development') {
      console.log('Development mode - Verification link:', verificationLink);
    } else {
      throw new Error('Failed to send verification email');
    }
  }
}

export async function sendStudentVerificationEmail(
  email: string,
  verificationToken: string
): Promise<void> {
  const verificationLink = `${FRONTEND_URL}/verify-student?token=${verificationToken}`;

  const params = {
    Source: FROM_EMAIL,
    Destination: {
      ToAddresses: [email],
    },
    Message: {
      Subject: {
        Data: 'Verify your student status - Housemate',
        Charset: 'UTF-8',
      },
      Body: {
        Html: {
          Data: `
            <!DOCTYPE html>
            <html>
              <head>
                <meta charset="UTF-8">
                <title>Verify Student Status</title>
              </head>
              <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                  <h2 style="color: #4A90E2;">Verify Your Student Status</h2>
                  <p>Click the button below to verify your student status with your .edu email address:</p>
                  <div style="margin: 30px 0;">
                    <a href="${verificationLink}" 
                       style="background-color: #50C878; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
                      Verify Student Status
                    </a>
                  </div>
                  <p style="color: #666; font-size: 14px;">
                    Or copy and paste this link into your browser:<br>
                    <a href="${verificationLink}" style="color: #4A90E2;">${verificationLink}</a>
                  </p>
                  <p style="color: #666; font-size: 14px;">
                    This link will expire in 24 hours.
                  </p>
                  <p style="margin-top: 20px;">
                    Once verified, you'll receive a "Verified Student" badge on your profile, helping you build trust with potential roommates.
                  </p>
                  <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                  <p style="color: #999; font-size: 12px;">
                    If you didn't request student verification, please ignore this email.
                  </p>
                </div>
              </body>
            </html>
          `,
          Charset: 'UTF-8',
        },
        Text: {
          Data: `Verify Your Student Status\n\nClick the link below to verify your student status with your .edu email address:\n\n${verificationLink}\n\nThis link will expire in 24 hours.\n\nOnce verified, you'll receive a "Verified Student" badge on your profile.\n\nIf you didn't request student verification, please ignore this email.`,
          Charset: 'UTF-8',
        },
      },
    },
  };

  try {
    const command = new SendEmailCommand(params);
    await sesClient.send(command);
    console.log(`Student verification email sent to ${email}`);
  } catch (error) {
    console.error('Error sending student verification email:', error);
    if (process.env.NODE_ENV === 'development') {
      console.log('Development mode - Verification link:', verificationLink);
    } else {
      throw new Error('Failed to send student verification email');
    }
  }
}

export async function sendPasswordResetEmail(
  email: string,
  name: string,
  resetToken: string
): Promise<void> {
  const resetLink = `${FRONTEND_URL}/reset-password?token=${resetToken}`;

  const params = {
    Source: FROM_EMAIL,
    Destination: {
      ToAddresses: [email],
    },
    Message: {
      Subject: {
        Data: 'Reset your Housemate password',
        Charset: 'UTF-8',
      },
      Body: {
        Html: {
          Data: `
            <!DOCTYPE html>
            <html>
              <head>
                <meta charset="UTF-8">
                <title>Reset Your Password</title>
              </head>
              <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
                  <h2 style="color: #4A90E2;">Password Reset Request</h2>
                  <p>Hi ${name},</p>
                  <p>We received a request to reset your password. Click the button below to create a new password:</p>
                  <div style="margin: 30px 0;">
                    <a href="${resetLink}" 
                       style="background-color: #4A90E2; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block;">
                      Reset Password
                    </a>
                  </div>
                  <p style="color: #666; font-size: 14px;">
                    Or copy and paste this link into your browser:<br>
                    <a href="${resetLink}" style="color: #4A90E2;">${resetLink}</a>
                  </p>
                  <p style="color: #666; font-size: 14px;">
                    This link will expire in 1 hour.
                  </p>
                  <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
                  <p style="color: #999; font-size: 12px;">
                    If you didn't request a password reset, please ignore this email or contact support if you have concerns.
                  </p>
                </div>
              </body>
            </html>
          `,
          Charset: 'UTF-8',
        },
        Text: {
          Data: `Hi ${name},\n\nWe received a request to reset your password. Click the link below to create a new password:\n\n${resetLink}\n\nThis link will expire in 1 hour.\n\nIf you didn't request a password reset, please ignore this email.`,
          Charset: 'UTF-8',
        },
      },
    },
  };

  try {
    const command = new SendEmailCommand(params);
    await sesClient.send(command);
    console.log(`Password reset email sent to ${email}`);
  } catch (error) {
    console.error('Error sending password reset email:', error);
    if (process.env.NODE_ENV === 'development') {
      console.log('Development mode - Reset link:', resetLink);
    } else {
      throw new Error('Failed to send password reset email');
    }
  }
}

export async function sendEmail(
  to: string,
  subject: string,
  body: string
): Promise<void> {
  const params = {
    Source: FROM_EMAIL,
    Destination: {
      ToAddresses: to.split(',').map(email => email.trim()),
    },
    Message: {
      Subject: {
        Data: subject,
        Charset: 'UTF-8',
      },
      Body: {
        Text: {
          Data: body,
          Charset: 'UTF-8',
        },
      },
    },
  };

  try {
    const command = new SendEmailCommand(params);
    await sesClient.send(command);
    console.log(`Email sent to ${to}`);
  } catch (error) {
    console.error('Error sending email:', error);
    if (process.env.NODE_ENV === 'development') {
      console.log('Development mode - Email content:', { to, subject, body });
    } else {
      throw new Error('Failed to send email');
    }
  }
}
