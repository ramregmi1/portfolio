<?php
declare(strict_types=1);
session_start();
if (!isset($_SESSION['csrf'])) $_SESSION['csrf'] = bin2hex(random_bytes(32));
try {
    $db = new PDO('mysql:host=127.0.0.1;dbname=csit_notes;charset=utf8mb4',
        getenv('CSIT_DB_USER') ?: 'root', getenv('CSIT_DB_PASSWORD') ?: '',
        [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION, PDO::ATTR_EMULATE_PREPARES=>false]);
    if ($_SERVER['REQUEST_METHOD']==='POST') {
        if (!hash_equals($_SESSION['csrf'], (string)($_POST['csrf'] ?? ''))) {http_response_code(403);exit('Invalid request');}
        if (isset($_POST['delete'])) {
            $stmt=$db->prepare('DELETE FROM notes WHERE id=?'); $stmt->execute([(int)$_POST['delete']]);
        } else {
            $title=trim((string)($_POST['title']??'')); $body=trim((string)($_POST['body']??''));
            if ($title!=='' && strlen($title)<=120 && strlen($body)<=4000) {
                $stmt=$db->prepare('INSERT INTO notes(title,body) VALUES (?,?)'); $stmt->execute([$title,$body]);
            }
        }
        header('Location: /');exit;
    }
    $notes=$db->query('SELECT id,title,body FROM notes ORDER BY id DESC LIMIT 100')->fetchAll(PDO::FETCH_ASSOC);
} catch (PDOException $e) {http_response_code(500);exit('Database unavailable. Follow the README setup first.');}
function esc(string $s):string{return htmlspecialchars($s,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');}
?>
<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Course Notes</title>
<style>body{font:16px system-ui;max-width:720px;margin:40px auto;padding:0 20px;color:#17243a;background:#f5f7fc}article,form{background:white;padding:16px;border-radius:12px;margin:12px 0}input,textarea,button{font:inherit;padding:10px;max-width:100%;box-sizing:border-box}input,textarea{display:block;width:100%;margin:8px 0}p{white-space:pre-wrap;overflow-wrap:anywhere}</style>
<h1>Course notes</h1><p>Local PHP/MySQL practice project.</p>
<form method="post"><input type="hidden" name="csrf" value="<?=esc($_SESSION['csrf'])?>"><label>Title<input name="title" required maxlength="120"></label><label>Note<textarea name="body" maxlength="4000" rows="4"></textarea></label><button>Save note</button></form>
<?php foreach($notes as $note): ?><article><h2><?=esc($note['title'])?></h2><p><?=esc($note['body'])?></p><form method="post"><input type="hidden" name="csrf" value="<?=esc($_SESSION['csrf'])?>"><button name="delete" value="<?=(int)$note['id']?>">Delete</button></form></article><?php endforeach; ?></html>
