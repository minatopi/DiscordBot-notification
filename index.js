const http = require('node:http')
const page = require('node:fs').readFileSync(__dirname + '/public/index.html')
http.createServer((req,res)=>{
  res.writeHead(200,{'Content-Type':'text/html; charset=utf-8'})
  res.end(page)
}).listen(process.env.PORT || 3000)
