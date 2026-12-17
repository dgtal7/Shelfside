"""Create a private, searchable front-cover index from LaunchBox's platform-wide metadata."""
from pathlib import Path
import os, re, sqlite3, zipfile
from xml.etree import ElementTree as ET
root = Path(__file__).parent / 'data' / 'coverpacks'
temp = root / 'catalog.build'
db = sqlite3.connect(temp)
db.executescript('''
DROP TABLE IF EXISTS games;
DROP TABLE IF EXISTS art;
CREATE TABLE games(id INTEGER PRIMARY KEY, title TEXT, platform TEXT);
CREATE TABLE art(file TEXT PRIMARY KEY, game INTEGER, region TEXT, kind TEXT);
''')
with zipfile.ZipFile(root / 'Metadata.zip') as archive, archive.open('Metadata.xml') as stream:
    events = ET.iterparse(stream, events=('start', 'end'))
    _, top = next(events)
    for event, row in events:
        if event != 'end' or row.tag not in ('Game', 'GameImage', 'GameAlternateName'):
            continue
        gid = row.findtext('DatabaseID')
        if row.tag == 'Game':
            db.execute('INSERT OR IGNORE INTO games VALUES(?,?,?)', (gid, row.findtext('Name'), row.findtext('Platform')))
        if row.tag == 'GameImage':
            kind = row.findtext('Type')
            file = row.findtext('FileName') or ''
            if kind in ('Box - Front','Steam Poster','Cart - Front','Disc') and re.fullmatch(r'[a-fA-F0-9-]{36}\.(jpg|jpeg|png|webp)',file):
                db.execute('INSERT OR IGNORE INTO art VALUES(?,?,?,?)',(file,gid,row.findtext('Region') or 'World',kind))
        row.clear()
        top.clear()
db.executescript('CREATE INDEX art_game ON art(game); CREATE INDEX games_platform ON games(platform); CREATE INDEX games_title ON games(title COLLATE NOCASE);')
print(db.execute('SELECT kind, count(*) FROM art GROUP BY kind').fetchall())
print(db.execute('SELECT platform,count(*) FROM games JOIN art ON games.id=art.game WHERE platform LIKE "%PlayStation%" OR platform LIKE "%Switch%" OR platform LIKE "%Xbox%" OR platform LIKE "%Windows%" GROUP BY platform').fetchall())
print(db.execute("SELECT count(distinct platform),count(distinct game) FROM games JOIN art ON games.id=art.game").fetchone())
db.close()
os.replace(temp,root / 'catalog.db')
