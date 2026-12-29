'use strict';
const fs=require('node:fs');
const read=name=>fs.readFileSync(__dirname+'/'+name,'utf8');
const html=read('page.html').replace('<!-- STYLES -->',()=>'<style>\n'+read('style.css')+'</style>')
  .replace('<!-- APP -->',()=>'<script>\n'+read('engine.js')+'\n'+read('app.js')+'</script>');
fs.writeFileSync(__dirname+'/index.html',html);
