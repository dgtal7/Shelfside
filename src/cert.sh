set -eu
cd /tmp
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 3650 -keyout root.key -out /keys/Discfolio.crt -subj '/CN=Discfolio private device CA' -addext 'basicConstraints=critical,CA:TRUE,pathlen:0' -addext 'keyUsage=critical,keyCertSign,cRLSign'
openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -keyout site.key -out site.csr -subj '/CN=localhost'
printf '%s\n' 'subjectAltName=IP:127.0.0.1,DNS:localhost' 'extendedKeyUsage=serverAuth' 'basicConstraints=critical,CA:FALSE' 'keyUsage=critical,digitalSignature' > ext
openssl x509 -req -in site.csr -CA /keys/Discfolio.crt -CAkey root.key -set_serial 7576 -days 365 -extfile ext -out /keys/site.crt
cp site.key /keys/