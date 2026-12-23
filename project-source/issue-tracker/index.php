<?php
declare(strict_types=1);
session_start();
$_SESSION['csrf'] ??= bin2hex(random_bytes(32));
const STATUSES=['Open','In progress','Resolved'];
const PRIORITIES=['Low','Medium','High'];
function h(string $value):string{return htmlspecialchars($value,ENT_QUOTES|ENT_SUBSTITUTE,'UTF-8');}
function valid(string $value,array $options):bool{return in_array($value,$options,true);}
function id():int{return filter_var($_POST['id']??0,FILTER_VALIDATE_INT,['options'=>['min_range'=>1]])?:0;}
function go():void{header('Location: /');exit;}
try{
 $db=new PDO('mysql:host=127.0.0.1;dbname=csit_issues;charset=utf8mb4',getenv('CSIT_DB_USER')?:'root',getenv('CSIT_DB_PASSWORD')?:'',[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_EMULATE_PREPARES=>false]);
 if($_SERVER['REQUEST_METHOD']==='POST'){
  if(!hash_equals($_SESSION['csrf'],(string)($_POST['csrf']??''))){http_response_code(403);exit('Invalid request');}
  $action=(string)($_POST['action']??'');
  if($action==='delete'&&id()>0){$db->prepare('DELETE FROM issues WHERE id=?')->execute([id()]);go();}
  if($action==='create'||$action==='update'){
   $title=trim((string)($_POST['title']??''));$desc=trim((string)($_POST['description']??''));$priority=(string)($_POST['priority']??'');$status=(string)($_POST['status']??'');
   if($title===''||strlen($title)>120||strlen($desc)>4000||!valid($priority,PRIORITIES)||!valid($status,STATUSES)){$_SESSION['message']='Enter a valid title, description, priority and status.';go();}
   if($action==='create')$db->prepare('INSERT INTO issues(title,description,priority,status) VALUES(?,?,?,?)')->execute([$title,$desc,$priority,$status]);
   elseif(id()>0)$db->prepare('UPDATE issues SET title=?,description=?,priority=?,status=? WHERE id=?')->execute([$title,$desc,$priority,$status,id()]);
   go();
  }
  http_response_code(400);exit('Unknown action');
 }
 $filter=(string)($_GET['status']??'All');$query=trim((string)($_GET['q']??''));if(strlen($query)>120)$query=substr($query,0,120);
 $where=[];$params=[];
 if(valid($filter,STATUSES)){$where[]='status=?';$params[]=$filter;}
 if($query!==''){$where[]='(title LIKE ? OR description LIKE ?)';$params[]='%'.$query.'%';$params[]='%'.$query.'%';}
 $stmt=$db->prepare('SELECT id,title,description,priority,status,created_at FROM issues'.($where?' WHERE '.implode(' AND ',$where):'').' ORDER BY id DESC LIMIT 100');$stmt->execute($params);$issues=$stmt->fetchAll(PDO::FETCH_ASSOC);
 $counts=array_fill_keys(STATUSES,0);foreach($db->query('SELECT status,COUNT(*) AS n FROM issues GROUP BY status') as $row)$counts[$row['status']]=(int)$row['n'];
}catch(PDOException $e){http_response_code(500);exit('Database unavailable. Read the local setup instructions.');}
$message=$_SESSION['message']??'';unset($_SESSION['message']);
function options(array $values,string $current):void{foreach($values as $value)echo '<option'.($value===$current?' selected':'').'>'.h($value).'</option>';}
function token():void{echo '<input type="hidden" name="csrf" value="'.h($_SESSION['csrf']).'">';}
?>
<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Campus Issue Tracker</title><style>
*{box-sizing:border-box}body{font:16px/1.5 system-ui;background:#f4f6fb;color:#14223a;margin:0}main{max-width:1000px;margin:auto;padding:28px 18px}h1{font-size:clamp(2rem,6vw,3.5rem);letter-spacing:-.05em;margin:8px 0 0}p{color:#4f607a;overflow-wrap:anywhere}.counts{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:20px 0}.counts div,section,article{background:white;border:1px solid #dce3ee;border-radius:14px;padding:18px}.counts strong{display:block;font-size:2rem}section,article{margin:12px 0}label{display:block;font-weight:600;font-size:.9rem;margin:8px 0}input,textarea,select,button{font:inherit;padding:10px;border-radius:8px;border:1px solid #b8c3d3}input,textarea{width:100%;margin-top:5px}button{background:#233f74;color:#fff;border-color:#233f74;cursor:pointer}button.delete{background:#fff;color:#982d3e;border-color:#e7bac1}.row{display:flex;align-items:end;gap:12px;flex-wrap:wrap}.row>*{flex:1}article h2{margin:0}.muted{font-size:.85rem}.message{color:#982d3e}details{margin:12px 0}summary{cursor:pointer;font-weight:600}@media(max-width:500px){.counts{gap:5px}.counts div{padding:10px}.row>*{flex-basis:100%}}
</style></head><body><main><span>LOCAL COURSEWORK DEMO</span><h1>Campus Issue Tracker</h1><p>Manage tasks, bugs and campus improvement ideas using PHP and MySQL.</p>
<div class="counts"><?php foreach($counts as $status=>$n):?><div><?=h($status)?><strong><?=$n?></strong></div><?php endforeach;?></div>
<?php if($message):?><p class="message" role="alert"><?=h($message)?></p><?php endif;?>
<section><h2>New issue</h2><form method="post"><?php token();?><input type="hidden" name="action" value="create"><input type="hidden" name="status" value="Open"><label>Title<input name="title" maxlength="120" required></label><label>Description<textarea name="description" maxlength="4000" rows="3"></textarea></label><div class="row"><label>Priority <select name="priority"><?php options(PRIORITIES,'Medium');?></select></label><button>Create issue</button></div></form></section>
<section><form method="get" class="row"><label>Search<input name="q" value="<?=h($query)?>" maxlength="120"></label><label>Status <select name="status"><?php options(array_merge(['All'],STATUSES),$filter);?></select></label><button>Filter</button></form></section>
<?php if(!$issues):?><p>No matching issues.</p><?php endif;?>
<?php foreach($issues as $issue):?><article><h2><?=h($issue['title'])?></h2><p class="muted"><?=h($issue['priority'])?> priority · <?=h($issue['status'])?> · <?=h($issue['created_at'])?></p><p><?=nl2br(h($issue['description']))?></p><details><summary>Edit issue</summary><form method="post"><?php token();?><input type="hidden" name="action" value="update"><input type="hidden" name="id" value="<?=(int)$issue['id']?>"><label>Title<input name="title" value="<?=h($issue['title'])?>" maxlength="120" required></label><label>Description<textarea name="description" maxlength="4000"><?=h($issue['description'])?></textarea></label><div class="row"><label>Priority <select name="priority"><?php options(PRIORITIES,$issue['priority']);?></select></label><label>Status <select name="status"><?php options(STATUSES,$issue['status']);?></select></label><button>Save changes</button></div></form></details><form method="post" onsubmit="return confirm('Delete this issue?')"><?php token();?><input type="hidden" name="action" value="delete"><input type="hidden" name="id" value="<?=(int)$issue['id']?>"><button class="delete">Delete issue</button></form></article><?php endforeach;?>
<p class="muted">Guided practice. Local use only; no multi-user authentication.</p></main></body></html>
