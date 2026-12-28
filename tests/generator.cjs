// Run from the project root with Node 18+.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const scope = vm.createContext({ TextEncoder, Blob });
for (const name of ['catalog', 'generator']) vm.runInContext(fs.readFileSync('docs/'+name+'.js','utf8'),scope);
const core=vm.runInContext('Builder',scope);
const devices=core.devices.flatMap(([,models])=>models);
const original="\uFEFF[Core.System]\r\nPaths=Keep\r\n[ConsoleVariables]\r\nr.Shadow.MaxResolution=777\r\nr.VSync=1\r\n";
const source=fs.readFileSync('Android_config/'+core.path,'utf8');
const fresh=core.settings('auto',true,true);
assert.equal(Object.keys(fresh).length,31);
assert.equal(new Set(devices.map(d=>d[0])).size,devices.length);
for (const [,label,tier] of devices) assert(core.presets[tier],label);
const outputs={};
for (const tier of Object.keys(core.presets)) {
  for (const a of [false,true]) for(const b of [false,true]) {
    const values=core.settings(tier,a,b);
    if (tier==='auto'&&!a&&!b) {
      assert.throws(()=>core.ini(values));
      continue;
    }
    const patch=core.ini(values);
    const lower=Object.keys(values).map(k=>k.toLowerCase());
    assert.equal(new Set(lower).size,lower.length);
    assert.doesNotMatch(patch,/deviceprofile|devicescore|dp\.override|mtk_|adreno|mali|vulkan|framepace|autocool|screenpercentage\s*=\s*100|^r\.screenpercentage=|r\.streaming\.mipbias|texturequality/im);
    if(a) assert.equal(values['wp.Runtime.LoadingRangeScale'],'0.8');
    if(b) assert.equal(values['r.Mobile.WaterSSRStep'],'16');
    const merged=core.merge(original,values);
    assert.equal(core.merge(merged,values),merged);
    assert.equal(core.merge(merged,fresh),core.merge(original,fresh));
    assert(merged.startsWith('\uFEFF[Core.System]\r\nPaths=Keep\r\n'));
    assert(merged.includes('r.VSync=1'));
    const real=core.merge(source,values);
    assert(real.includes('dp.Override=Android_Mali_G61x'));
    assert.equal(core.merge(real,values),real);
    outputs[tier+Number(a)+Number(b)]={patch,merged};
  }
}
assert.throws(()=>core.merge('invalid',fresh));
assert.throws(()=>core.merge('[ConsoleVariables]\n[consolevariables]',fresh));
assert.throws(()=>core.merge('[ConsoleVariables]\n; WuWa generator begin',fresh));
assert.throws(()=>core.settings('bad',true,true));
assert.equal(core.merge(core.merge('',fresh),fresh),core.merge('',fresh));
assert(fs.readFileSync('docs/index.html','utf8').includes('https://discord.gg/BbTHFQVJ4'));
console.log(devices.length+' device choices and '+Object.keys(outputs).length+' valid combinations verified');
if(process.argv[2]){
  (async()=>{
    const folder=process.argv[2];
    fs.writeFileSync(path.join(folder,'cases.json'),JSON.stringify({original,outputs}));
    const zip=core.bundle(fresh,'universal');
    fs.writeFileSync(path.join(folder,'setup.zip'),Buffer.from(await zip.arrayBuffer()));
  })().catch(err=>{console.error(err);process.exitCode=1});
}
