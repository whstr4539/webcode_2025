const http = require('http');

function postJson(path, data, headers={}, port=22222, host='localhost'){
  return new Promise((resolve,reject)=>{
    const d = JSON.stringify(data);
    const options = {
      host,
      port,
      path,
      method: 'POST',
      headers: Object.assign({
        'Content-Type':'application/json',
        'Content-Length': Buffer.byteLength(d)
      }, headers)
    };
    const req = http.request(options, res=>{
      let buf='';
      res.on('data', c=>buf+=c);
      res.on('end', ()=>{
        try{ const json = JSON.parse(buf); resolve({status: res.statusCode, body: json}); }
        catch(e){ resolve({status: res.statusCode, body: buf}); }
      });
    });
    req.on('error', e=>reject(e));
    req.write(d);
    req.end();
  });
}

(async ()=>{
  try{
    console.log('Trying login...');
    const login = await postJson('/auth/login',{username:'admin',password:'123456'});
    console.log('LOGIN', login.status);
    console.log(JSON.stringify(login.body, null, 2));
    if(!login.body || !login.body.token){ console.error('No token in login response'); process.exit(2); }
    const token = login.body.token;
    console.log('Requesting menu list...');
    const menu = await postJson('/api/base/getMenuList', {}, {Authorization: 'Bearer ' + token});
    console.log('MENU STATUS', menu.status);
    console.log(JSON.stringify(menu.body, null, 2));
  }catch(e){ console.error('ERR', e); process.exit(1); }
})();