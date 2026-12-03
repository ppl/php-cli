<?php
// Prosty handler formularza kontaktowego dla hostingu z PHP (np. obecny serwer Apache).
// Na Netlify formularz obsłuży Netlify Forms (atrybut data-netlify) – ten plik nie jest wtedy używany.
declare(strict_types=1);

const TO = 'biuro@mlyn-gasiorowo.pl';
const FROM = 'formularz@mlyn-gasiorowo.pl';
const THANKS = '/podziekowanie/';

if ($_SERVER['REQUEST_METHOD'] !== 'POST') { header('Location: /kontakt/', true, 303); exit; }
if (!empty($_POST['website'])) { header('Location: ' . THANKS, true, 303); exit; } // honeypot

$clean = fn(string $k, int $max = 200): string => trim(mb_substr(str_replace(["\r", "\n"], ' ', (string)($_POST[$k] ?? '')), 0, $max));
$name = $clean('name');
$email = filter_var($clean('email'), FILTER_VALIDATE_EMAIL) ?: '';
$phone = $clean('phone', 40);
$subject = $clean('subject', 120) ?: 'Zapytanie ze strony';
$message = trim(mb_substr((string)($_POST['message'] ?? ''), 0, 5000));

if ($name === '' || $email === '' || $message === '' || empty($_POST['consent'])) {
    http_response_code(422);
    header('Content-Type: text/html; charset=utf-8');
    echo '<p>Uzupełnij wymagane pola formularza. <a href="/kontakt/#formularz">Wróć</a></p>';
    exit;
}

$body = "Imię i nazwisko: $name\nE-mail: $email\nTelefon: $phone\nTemat: $subject\n\n$message\n";
$headers = [
    'From' => 'Młyn Gąsiorowo <' . FROM . '>',
    'Reply-To' => $email,
    'Content-Type' => 'text/plain; charset=UTF-8',
];
$ok = mail(TO, '=?UTF-8?B?' . base64_encode('[mlyn-gasiorowo.pl] ' . $subject) . '?=', $body, $headers);
header('Location: ' . ($ok ? THANKS : '/kontakt/?blad=1#formularz'), true, 303);
