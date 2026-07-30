<?php
use PHPMailer\PHPMailer\PHPMailer;
use PHPMailer\PHPMailer\Exception;

require __DIR__ . '/vendor/autoload.php';

header('Content-Type: application/json');

function respond($success, $message) {
    echo json_encode(['success' => $success, 'message' => $message]);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    respond(false, 'Invalid request method.');
}

$name = trim($_POST['name'] ?? '');
$email = trim($_POST['email'] ?? '');
$phone = trim($_POST['phone'] ?? '');
$message = trim($_POST['message'] ?? '');

if ($name === '' || $email === '' || $phone === '' || $message === '') {
    respond(false, 'Please fill in all required fields.');
}

$mailtrapUsername = '5ec5da40f521f2';
$mailtrapPassword = 'f5726ebaf48343';

if ($mailtrapUsername === '' || $mailtrapPassword === '' || strpos($mailtrapPassword, '*') !== false) {
    respond(false, 'Mailtrap SMTP credentials are not configured correctly. Please set the Mailtrap username and password in send-contact.php.');
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    respond(false, 'Please enter a valid email address.');
}

$mail = new PHPMailer(true);

try {
    $mail->isSMTP();
    $mail->Host = 'sandbox.smtp.mailtrap.io';
    $mail->SMTPAuth = true;
    $mail->Username = $mailtrapUsername;
    $mail->Password = $mailtrapPassword;
    $mail->Port = 2525;
    $mail->SMTPSecure = PHPMailer::ENCRYPTION_STARTTLS;
    $mail->SMTPAutoTLS = true;

    $mail->setFrom('no-reply@elegantengineering.org', 'Elegance Energy Solutions');
    $mail->addAddress('info@elegantengineering.org', 'Elegance Energy Solutions');
    $mail->addReplyTo($email, $name);

    $mail->isHTML(true);
    $mail->Subject = 'Contact form submission from ' . $name;
    $mail->Body = '<p><strong>Name:</strong> ' . htmlspecialchars($name) . '</p>' .
                  '<p><strong>Email:</strong> ' . htmlspecialchars($email) . '</p>' .
                  '<p><strong>Phone:</strong> ' . htmlspecialchars($phone) . '</p>' .
                  '<p><strong>Message:</strong><br>' . nl2br(htmlspecialchars($message)) . '</p>';
    $mail->AltBody = 'Name: ' . $name . '\nEmail: ' . $email . '\nPhone: ' . $phone . '\nMessage:\n' . $message;

    $mail->send();
    respond(true, 'Your message has been sent successfully.');
} catch (Exception $e) {
    respond(false, 'Mailer Error: ' . $mail->ErrorInfo);
}
