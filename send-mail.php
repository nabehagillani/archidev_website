<?php
/**
 * send-mail.php
 * Contact form se PHP ke through email bhejta hai.
 * Koi database/PDO use nahi hua - sirf validation + PHP mail() function.
 */

header('Content-Type: application/json');

// -------- Settings: apni email yahan daalein --------
$to_email = "archidevsystems@gmail.com";
$site_name = "Archidev Website";

// Sirf POST request allow karein
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Invalid request method.']);
    exit;
}

// -------- Input lena aur clean karna --------
$name    = isset($_POST['name']) ? trim($_POST['name']) : '';
$email   = isset($_POST['email']) ? trim($_POST['email']) : '';
$service = isset($_POST['service']) ? trim($_POST['service']) : 'Not specified';
$message = isset($_POST['message']) ? trim($_POST['message']) : '';

// -------- Validation --------
$errors = [];

if ($name === '' || strlen($name) > 100) {
    $errors[] = "Please enter a valid name.";
}

if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    $errors[] = "Please enter a valid email address.";
}

if ($message === '' || strlen($message) > 3000) {
    $errors[] = "Please enter a message (max 3000 characters).";
}

// Header injection se bachne ke liye - email/name mein newline allow nahi
if (preg_match('/[\r\n]/', $email) || preg_match('/[\r\n]/', $name)) {
    $errors[] = "Invalid characters detected.";
}

if (!empty($errors)) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => implode(' ', $errors)]);
    exit;
}

// -------- Email content banana --------
$safe_name    = htmlspecialchars($name, ENT_QUOTES, 'UTF-8');
$safe_service = htmlspecialchars($service, ENT_QUOTES, 'UTF-8');
$safe_message = nl2br(htmlspecialchars($message, ENT_QUOTES, 'UTF-8'));

$subject = "New Contact Form Message - $service";

$body = "
<html>
<body style='font-family: Arial, sans-serif; color: #1E2A2F;'>
    <h2 style='color: #2B3A42;'>New message from $site_name</h2>
    <p><strong>Name:</strong> $safe_name</p>
    <p><strong>Email:</strong> $email</p>
    <p><strong>Interested in:</strong> $safe_service</p>
    <p><strong>Message:</strong><br>$safe_message</p>
</body>
</html>
";

// -------- Headers --------
$headers  = "MIME-Version: 1.0" . "\r\n";
$headers .= "Content-type: text/html; charset=UTF-8" . "\r\n";
$headers .= "From: $site_name <no-reply@" . $_SERVER['HTTP_HOST'] . ">" . "\r\n";
$headers .= "Reply-To: $email" . "\r\n";

// -------- Email bhejna --------
$sent = mail($to_email, $subject, $body, $headers);

if ($sent) {
    echo json_encode(['success' => true, 'message' => "Thanks — your message is in. We'll reply within 1 business day."]);
} else {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => "Something went wrong sending your message. Please email us directly at $to_email."]);
}
