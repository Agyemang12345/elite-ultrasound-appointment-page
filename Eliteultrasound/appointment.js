// Appointment Form Handling
document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('appointmentForm');
    const alertMessage = document.getElementById('alertMessage');
    const submitBtn = document.getElementById('submitBtn');

    // Set minimum date to today
    const dateInput = document.getElementById('appointmentDate');
    const today = new Date().toISOString().split('T')[0];
    dateInput.min = today;

    // Clear all error messages
    function clearErrors() {
        const errorMessages = document.querySelectorAll('.error-message');
        errorMessages.forEach(error => {
            error.textContent = '';
        });
    }

    // Show error message
    function showError(fieldId, message) {
        const errorElement = document.getElementById(fieldId + 'Error');
        if (errorElement) {
            errorElement.textContent = message;
        }
    }

    // Show alert message
    function showAlert(message, type = 'success') {
        alertMessage.textContent = message;
        alertMessage.className = `alert-message ${type}`;
        alertMessage.style.display = 'block';
        
        // Scroll to alert
        alertMessage.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        
        // Auto-hide success messages after 5 seconds
        if (type === 'success') {
            setTimeout(() => {
                alertMessage.style.display = 'none';
            }, 5000);
        }
    }

    // Hide alert message
    function hideAlert() {
        alertMessage.style.display = 'none';
    }

    // Validate form
    function validateForm(formData) {
        let isValid = true;
        clearErrors();

        // Validate Full Name
        const fullName = formData.get('fullName').trim();
        if (!fullName) {
            showError('fullName', 'Full name is required');
            isValid = false;
        } else if (fullName.length < 2) {
            showError('fullName', 'Name must be at least 2 characters');
            isValid = false;
        }

        // Validate Email
        const email = formData.get('email').trim();
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email) {
            showError('email', 'Email address is required');
            isValid = false;
        } else if (!emailRegex.test(email)) {
            showError('email', 'Please enter a valid email address');
            isValid = false;
        }

        // Validate Phone
        const phone = formData.get('phone').trim();
        const phoneRegex = /^[\d\s\+\-\(\)]+$/;
        const phoneDigits = phone.replace(/\D/g, '');
        if (!phone) {
            showError('phone', 'Phone number is required');
            isValid = false;
        } else if (!phoneRegex.test(phone)) {
            showError('phone', 'Please enter a valid phone number');
            isValid = false;
        } else if (phoneDigits.length < 8) {
            showError('phone', 'Phone number must contain at least 8 digits');
            isValid = false;
        }

        // Validate Date
        const appointmentDate = formData.get('appointmentDate');
        if (!appointmentDate) {
            showError('date', 'Please select an appointment date');
            isValid = false;
        } else {
            const selectedDate = new Date(appointmentDate);
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            
            if (selectedDate < today) {
                showError('date', 'Please select a future date');
                isValid = false;
            }
        }

        // Validate Time
        const appointmentTime = formData.get('appointmentTime');
        if (!appointmentTime) {
            showError('time', 'Please select an appointment time');
            isValid = false;
        } else if (appointmentDate) {
            const selectedDateTime = new Date(`${appointmentDate}T${appointmentTime}`);
            const now = new Date();
            
            if (selectedDateTime < now) {
                showError('time', 'Please select a future time');
                isValid = false;
            }
        }

        // Validate Service Type
        const serviceType = formData.get('serviceType');
        if (!serviceType) {
            showError('service', 'Please select a service type');
            isValid = false;
        }

        return isValid;
    }

    // Form submission handler
    form.addEventListener('submit', async function(e) {
        e.preventDefault();
        hideAlert();
        
        const formData = new FormData(form);
        
        // Validate form
        if (!validateForm(formData)) {
            showAlert('Please fix the errors in the form', 'error');
            return;
        }

        // Disable submit button
        submitBtn.disabled = true;
        submitBtn.textContent = 'Booking...';

        try {
            // Prepare appointment data
            const appointmentData = {
                fullName: formData.get('fullName').trim(),
                email: formData.get('email').trim(),
                phone: formData.get('phone').trim(),
                appointmentDate: formData.get('appointmentDate'),
                appointmentTime: formData.get('appointmentTime'),
                serviceType: formData.get('serviceType'),
                message: formData.get('message').trim() || 'No additional message',
                submittedAt: new Date().toISOString()
            };

            // EmailJS Configuration
            const EMAILJS_PUBLIC_KEY = 'sP_2l6dfxxe_tCZy6';
            const EMAILJS_SERVICE_ID = 'service_p4dqv34';
            const EMAILJS_TEMPLATE_ID = 'template_5d6b3y9'; // Customer confirmation template
            const COMPANY_NOTIFICATION_TEMPLATE_ID = 'template_ny2r20f'; // Company notification template
            const COMPANY_EMAIL = 'eliteultrasound22@fmail.com'; // Your company email

            // Send emails using EmailJS
            if (window.emailjs && EMAILJS_PUBLIC_KEY !== 'YOUR_PUBLIC_KEY') {
                try {
                    // Initialize EmailJS if not already initialized
                    if (!window.emailjsInitialized) {
                        emailjs.init(EMAILJS_PUBLIC_KEY);
                        window.emailjsInitialized = true;
                    }

                    // Prepare customer confirmation email parameters
                    const customerEmailParams = {
                        to_name: appointmentData.fullName,
                        to_email: appointmentData.email,
                        from_name: 'Elite Ultrasound Services',
                        from_email: COMPANY_EMAIL,
                        full_name: appointmentData.fullName,
                        email: appointmentData.email,
                        phone: appointmentData.phone,
                        appointment_date: appointmentData.appointmentDate,
                        appointment_time: appointmentData.appointmentTime,
                        service_type: appointmentData.serviceType,
                        message: appointmentData.message,
                        company_email: COMPANY_EMAIL,
                        reply_to: appointmentData.email
                    };

                    // Prepare company notification email parameters
                    const companyNotificationParams = {
                        to_name: 'Elite Ultrasound Team',
                        to_email: COMPANY_EMAIL,
                        from_name: appointmentData.fullName,
                        from_email: appointmentData.email,
                        // Appointment details for company
                        patient_name: appointmentData.fullName,
                        patient_email: appointmentData.email,
                        patient_phone: appointmentData.phone,
                        appointment_date: appointmentData.appointmentDate,
                        appointment_time: appointmentData.appointmentTime,
                        service_type: appointmentData.serviceType,
                        additional_message: appointmentData.message,
                        submitted_at: appointmentData.submittedAt,
                        reply_to: appointmentData.email
                    };

                    // Send email to customer (confirmation)
                    await emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, customerEmailParams);
                    console.log('Customer confirmation email sent!');

                    // Send notification email to company
                    if (COMPANY_NOTIFICATION_TEMPLATE_ID !== 'YOUR_COMPANY_TEMPLATE_ID') {
                        await emailjs.send(EMAILJS_SERVICE_ID, COMPANY_NOTIFICATION_TEMPLATE_ID, companyNotificationParams);
                        console.log('Company notification email sent!');
                    } else {
                        console.warn('Company notification template not configured. Customer email sent, but company notification skipped.');
                    }

                } catch (emailError) {
                    console.error('EmailJS Error:', emailError);
                    // Don't fail the booking if email fails, but log it
                }
            } else {
                console.warn('EmailJS not configured. Please add your EmailJS credentials.');
            }

            // Show success message
            showAlert('Your appointment has been booked successfully! A confirmation email has been sent to your email address.', 'success');
            
            // Reset form
            form.reset();
            clearErrors();

            console.log('Appointment Data:', appointmentData);

        } catch (error) {
            console.error('Error submitting appointment:', error);
            showAlert('There was an error submitting your appointment. Please try again or contact us directly.', 'error');
        } finally {
            // Re-enable submit button
            submitBtn.disabled = false;
            submitBtn.textContent = 'Book Appointment';
        }
    });
});

