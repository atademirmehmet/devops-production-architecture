const nodemailer = require('nodemailer');
const crypto = require('crypto');
const logger = require('../config/logger');

// SMTP Transport
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.SMTP_PORT || '587'),
    secure: false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
    }
});

// Generate verification token
const generateVerificationToken = () => {
    return crypto.randomBytes(32).toString('hex');
};

// Send verification email
const sendVerificationEmail = async (email, token) => {
    const baseUrl = process.env.FRONTEND_URL || 'https://devblog.mehmetatademir.com.tr';
    const verificationUrl = `${baseUrl}/verify-email/${token}`;

    const mailOptions = {
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: email,
        subject: 'DevBlog - E-posta Adresinizi Doğrulayın',
        html: `
            <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; border-radius: 16px; overflow: hidden;">
                <div style="background: linear-gradient(135deg, #6366f1, #8b5cf6); padding: 40px 30px; text-align: center;">
                    <h1 style="color: white; margin: 0; font-size: 28px;">DevBlog</h1>
                    <p style="color: rgba(255,255,255,0.8); margin-top: 8px;">E-posta Doğrulama</p>
                </div>
                <div style="padding: 40px 30px; color: #e2e8f0;">
                    <p style="font-size: 16px; line-height: 1.6;">Merhaba,</p>
                    <p style="font-size: 16px; line-height: 1.6;">DevBlog'a kayıt olduğunuz için teşekkürler! Hesabınızı aktifleştirmek için aşağıdaki butona tıklayın:</p>
                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${verificationUrl}" style="background: linear-gradient(135deg, #6366f1, #8b5cf6); color: white; padding: 14px 40px; text-decoration: none; border-radius: 8px; font-size: 16px; font-weight: 600; display: inline-block;">
                            Hesabımı Doğrula
                        </a>
                    </div>
                    <p style="font-size: 14px; color: #94a3b8;">Bu link 24 saat geçerlidir.</p>
                    <p style="font-size: 14px; color: #94a3b8;">Bu e-postayı siz talep etmediyseniz, görmezden gelebilirsiniz.</p>
                    <hr style="border: none; border-top: 1px solid #334155; margin: 30px 0;">
                    <p style="font-size: 12px; color: #64748b; text-align: center;">
                        Link çalışmıyorsa bu URL'yi tarayıcınıza yapıştırın:<br>
                        <a href="${verificationUrl}" style="color: #818cf8; word-break: break-all;">${verificationUrl}</a>
                    </p>
                </div>
            </div>
        `
    };

    try {
        await transporter.sendMail(mailOptions);
        logger.info('Verification email sent', { email });
        return true;
    } catch (error) {
        logger.error('Failed to send verification email', { email, error: error.message });
        throw error;
    }
};

module.exports = { generateVerificationToken, sendVerificationEmail };
