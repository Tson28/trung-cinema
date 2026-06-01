const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const sendEmail = async ({ to, subject, html }) => {
  try {
    if (!process.env.SMTP_USER) {
      console.log('Email service not configured, skipping email:', subject);
      return;
    }
    await transporter.sendMail({
      from: `"Trung Cinema" <${process.env.SMTP_USER}>`,
      to,
      subject,
      html,
    });
  } catch (error) {
    console.error('Email send error:', error.message);
  }
};

const sendBookingConfirmation = async (booking) => {
  const seats = booking.seats.map(s => `${s.row}${s.seat}`).join(', ');
  await sendEmail({
    to: booking.customerEmail,
    subject: `Xác nhận đặt vé - ${booking.bookingCode}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #dc2626;">Xác nhận đặt vé thành công</h2>
        <p>Mã đặt vé: <strong>${booking.bookingCode}</strong></p>
        <p>Tên phim: ${booking.movie?.title}</p>
        <p>Rạp: ${booking.theater?.name}</p>
        <p>Ngày: ${new Date(booking.showtime?.date).toLocaleDateString('vi-VN')}</p>
        <p>Giờ: ${booking.showtime?.startTime}</p>
        <p>Ghế: ${seats}</p>
        <p>Tổng tiền: ${booking.totalPrice.toLocaleString('vi-VN')}đ</p>
        <p>Cảm ơn bạn đã đặt vé tại Trung Cinema!</p>
      </div>
    `,
  });
};

module.exports = { sendEmail, sendBookingConfirmation };
