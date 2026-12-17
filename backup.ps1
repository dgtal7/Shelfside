Set-Location $PSScriptRoot
docker compose exec -T app node --input-type=module -e "import {DatabaseSync,backup} from 'node:sqlite';import fs from 'node:fs';const db=new DatabaseSync('/data/library.db',{readOnly:true});const file='/backups/disc-'+Date.now()+'.db';await backup(db,file+'.tmp');const check=new DatabaseSync(file+'.tmp',{readOnly:true});if(check.prepare('pragma integrity_check').get().integrity_check!=='ok')throw Error('Bad backup');check.close();fs.renameSync(file+'.tmp',file);console.log(file)"
if($LASTEXITCODE){throw 'Backup failed'}
