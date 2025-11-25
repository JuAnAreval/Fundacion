import nodemailer from 'nodemailer';

// Función para enviar email de solicitud aprobada
export const enviarEmailSolicitudAprobada = async (usuarioEmail, usuarioNombre, mascotaNombre, fundacionNombre) => {
    try {
        // Configuración del transportador de email
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS
            }
        });

        const mailOptions = {
            from: process.env.EMAIL_USER,
            to: usuarioEmail,
            subject: '¡Felicitaciones! Tu solicitud de adopción ha sido aprobada',
            html: `
                <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
                    <h2 style="color: #38a169;">¡Felicitaciones ${usuarioNombre}!</h2>

                    <p>Tu solicitud de adopción para <strong>${mascotaNombre}</strong> ha sido <strong>aprobada</strong> por la fundación <strong>${fundacionNombre}</strong>.</p>

                    <p>Por favor, acércate a la fundación lo antes posible para completar el proceso de adopción y llevarte a tu nuevo compañero.</p>

                    <div style="background-color: #f7fafc; padding: 20px; border-radius: 8px; margin: 20px 0;">
                        <h3 style="color: #2d3748; margin-top: 0;">Información importante:</h3>
                        <ul style="color: #4a5568;">
                            <li>Lleva tu cedula de ciudadania</li>
                            <li>Prepara tu hogar para recibir a la mascota</li>
                            <li>Revisa los términos y condiciones de adopción</li>
                        </ul>
                    </div>

                    <p style="color: #718096; font-size: 14px;">
                        Si tienes alguna pregunta, no dudes en contactar a la fundación.
                    </p>

                    <p style="color: #38a169; font-weight: bold;">
                        ¡Gracias por darle un hogar a una mascota!
                    </p>
                </div>
            `
        };

        const info = await transporter.sendMail(mailOptions);
        console.log('Email enviado:', info.messageId);
        return { success: true, messageId: info.messageId };
    } catch (error) {
        console.error('Error al enviar email:', error);
        return { success: false, error: error.message };
    }
};
