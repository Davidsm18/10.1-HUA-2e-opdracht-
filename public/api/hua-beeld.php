<?php
// PHP-versie van /api/hua-beeld voor hosting bij Hostinger (Apache + PHP).
// Doet precies hetzelfde als api/_hua-beeld-core.js (die draait op Vercel en in `npm run dev`):
// zet een link naar een archiefbeeld van Het Utrechts Archief om naar
// { uuid, catalogusnummer, beschrijving, maker, link }.
// Alleen links naar hetutrechtsarchief.nl worden opgehaald (geen open proxy).

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

const TOEGESTANE_HOSTS = ['hetutrechtsarchief.nl', 'www.hetutrechtsarchief.nl'];
const UUID_RE = '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i';

function antwoord(int $status, array $body): void {
    http_response_code($status);
    if ($status === 200) {
        header('Cache-Control: public, max-age=86400');
    }
    echo json_encode($body, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

// "903109, Gezicht op ... Gaard., Het Utrechts Archief, fotograaf/filmer"
function ontleedOmschrijving(string $omschrijving): array {
    $tekst = trim($omschrijving);
    if (!preg_match('/^([^,]+),\s([\s\S]+?\.)(?:,\s([\s\S]*))?$/u', $tekst, $m)) {
        return ['catalogusnummer' => '', 'beschrijving' => $tekst, 'maker' => ''];
    }
    $nummer = $m[1];
    $beschrijving = $m[2];
    $rest = $m[3] ?? '';
    $delen = array_values(array_filter(preg_split('/,\s/u', $rest), 'strlen'));
    if ($delen && preg_match('/(fotogra|tekenaar|filmer|vervaardiger|kunstenaar|graveur|schilder|uitgever)/i', end($delen))) {
        array_pop($delen);
    }
    return [
        'catalogusnummer' => trim($nummer),
        'beschrijving' => trim($beschrijving),
        'maker' => trim(implode(', ', $delen)),
    ];
}

if ($_SERVER['REQUEST_METHOD'] !== 'GET') {
    antwoord(405, ['fout' => 'Alleen GET is toegestaan.']);
}

$link = trim((string)($_GET['link'] ?? ''));
$delen = parse_url($link);
if ($link === '' || $delen === false || empty($delen['scheme']) || empty($delen['host'])) {
    antwoord(400, ['fout' => 'Dit is geen geldige link.']);
}
$host = strtolower($delen['host']);
$pad = $delen['path'] ?? '';

// Directe link naar de beeldserver: uuid staat er al in.
if ($host === 'images.memorix.nl') {
    if (!preg_match(UUID_RE, $pad, $u)) {
        antwoord(400, ['fout' => 'Geen beeld-ID gevonden in deze link.']);
    }
    antwoord(200, ['uuid' => strtolower($u[0]), 'catalogusnummer' => '', 'beschrijving' => '', 'maker' => '', 'link' => $link]);
}

if (strtolower($delen['scheme']) !== 'https' || !in_array($host, TOEGESTANE_HOSTS, true)) {
    antwoord(400, ['fout' => 'Gebruik een link van hetutrechtsarchief.nl (bijvoorbeeld https://hetutrechtsarchief.nl/beeld/...).']);
}

$ch = curl_init($link);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_FOLLOWLOCATION => true,
    CURLOPT_MAXREDIRS => 5,
    CURLOPT_PROTOCOLS => CURLPROTO_HTTPS,
    CURLOPT_REDIR_PROTOCOLS => CURLPROTO_HTTPS,
    CURLOPT_TIMEOUT => 8,
    CURLOPT_USERAGENT => 'Mozilla/5.0 (Ontmoet de Oudegracht CMS)',
]);
$html = curl_exec($ch);
$fout = curl_errno($ch);
$code = curl_getinfo($ch, CURLINFO_RESPONSE_CODE);
$eindUrl = curl_getinfo($ch, CURLINFO_EFFECTIVE_URL);

if ($fout === CURLE_OPERATION_TIMEDOUT) {
    antwoord(502, ['fout' => 'Het archief reageerde niet op tijd.']);
}
if ($html === false) {
    antwoord(502, ['fout' => 'Ophalen bij het archief is mislukt.']);
}
if (!in_array(strtolower((string)parse_url($eindUrl, PHP_URL_HOST)), TOEGESTANE_HOSTS, true)) {
    antwoord(400, ['fout' => 'De link verwijst naar een andere website.']);
}
if ($code < 200 || $code >= 300) {
    antwoord(404, ['fout' => "Het archief gaf foutcode $code."]);
}

preg_match('/property="og:image"\s+content="([^"]+)"/', $html, $img);
preg_match('/property="og:description"\s+content="([^"]*)"/', $html, $desc);
if (empty($img[1]) || !preg_match(UUID_RE, $img[1], $u)) {
    antwoord(404, ['fout' => 'Op deze pagina is geen afbeelding gevonden.']);
}
$info = ontleedOmschrijving(html_entity_decode($desc[1] ?? '', ENT_QUOTES | ENT_HTML5, 'UTF-8'));
antwoord(200, ['uuid' => strtolower($u[0])] + $info + ['link' => $link]);
