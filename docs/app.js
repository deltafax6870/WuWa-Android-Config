"use strict";
const find = id => document.getElementById(id);
const chip = find("chip"), preset = find("preset"), first = find("first"), second = find("second");
const recommendations = new Map();
let source = null, merged = "", selected = {}, patch = "";

for (const [brand, entries] of Builder.devices) {
  const group = document.createElement("optgroup");
  group.label = brand;
  for (const [key, title, tier] of entries) {
    group.append(new Option(title, key));
    recommendations.set(key,tier);
  }
  chip.append(group);
}
for (const [id, [title]] of Object.entries(Builder.presets)) preset.add(new Option(title,id));
if (location.hostname.endsWith(".github.io")) {
  const link = find("repo");
  link.href = "https://github.com/" + location.hostname.split(".")[0] + "/WuWa-Android-Config";
  link.hidden = false;
}
function refresh() {
  selected = Builder.settings(preset.value, first.checked, second.checked);
  const count = Object.keys(selected).length;
  patch = count ? Builder.ini(selected) : "";
  find("explain").textContent = Builder.presets[preset.value][1];
  find("feedback").textContent = "";
  find("file-error").textContent = "";
  find("summary").textContent = Builder.presets[preset.value][0] + "   /   " + count + " settings";
  const code = find("code");
  code.replaceChildren();
  for (const line of patch.trim().split("\n")) {
    const el = document.createElement("span");
    if (!line.includes("=")) {
      el.className = "section";
      el.textContent = line || "Select a preset or an optimization pass.";
    } else {
      const [key, value] = line.split("=");
      const number = document.createElement("strong");
      number.textContent = value;
      el.append(key+"=",number);
    }
    code.append(el,"\n");
  }
  code.parentElement.scrollTop = 0;
  for (const id of ["copy","download","save","applyLocal"]) find(id).disabled = !patch;
  find("imported").hidden = source === null;
  if (source !== null) {
    const hasOverride = /^\s*(?:dp\.Override|DeviceScore|r\.Vulkan\.FakeMemoryLimit)\s*=/im.test(source);
    find("details").textContent = "Local file loaded. The ZIP stays generic." +
      (hasOverride ? " Your INI contains device or memory overrides. They are preserved. Check compatibility before copying." : "");
    try { merged = patch ? Builder.merge(source, selected) : ""; }
    catch (err) {
      merged = "";
      find("save").disabled = true;
      find("file-error").textContent = err.message;
    }
  }
}
function suggest() { preset.value = recommendations.get(chip.value); refresh(); }
chip.onchange = suggest;
find("reset").onclick = () => { first.checked = second.checked = true; suggest(); };
for (const input of [preset, first, second]) input.onchange = refresh;
function download(name, blob) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.download = name;
  a.href = url;
  document.body.append(a);
  a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url),30000);
}
find("download").onclick = () => {
  const id = chip.value + "-" + preset.value + (first.checked ? "-p1" : "") + (second.checked ? "-p2" : "");
  download("WuWa-"+id+".zip",Builder.bundle(selected,id));
  find("feedback").textContent = "ZIP generated. See the instructions below to apply it.";
};
find("copy").onclick = async () => {
  try {
    await navigator.clipboard.writeText(patch);
    find("feedback").textContent = "Copied the patch. Merge it into your existing Engine.ini.";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(find("code"));
    const selection = window.getSelection();
    selection.removeAllRanges(); selection.addRange(range);
    find("feedback").textContent = "Patch selected. Use your device’s Copy command.";
  }
};
find("load").onclick = () => find("file").click();
find("file").onchange = async event => {
  const input = event.target, file = input.files[0];
  if (!file) return;
  input.value = "";
  try {
    if (!/\.ini$/i.test(file.name) || file.size>2097152) throw new Error("Choose an INI file up to 2 MiB.");
    if (/^(DeviceProfiles|GameUserSettings|Scalability)\.ini$/i.test(file.name))
      throw new Error("Choose Engine.ini, not a profile or preferences file.");
    source = new TextDecoder("utf-8",{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer());
    refresh();
  } catch (err) {
    source = null;
    refresh();
    find("file-error").textContent = err.message;
  }
};
find("save").onclick = () => {
  if (merged) download("Engine.ini",new Blob([merged],{type:"text/plain;charset=utf-8"}));
};
find("remove").onclick = () => { source = null; merged = ""; refresh(); };
suggest();

// A local working copy can be updated directly when the browser supports it.
// Only Engine.ini in the folder chosen in the user gesture is writable.
const applyLocal = find("applyLocal");
if (typeof window.showDirectoryPicker === "function") applyLocal.hidden = false;
async function writeText(handle, text) {
  const stream = await handle.createWritable();
  try {
    await stream.write(text);
    await stream.close();
  } catch (error) {
    await stream.abort().catch(()=>{});
    throw error;
  }
}
async function readText(handle) {
  const file = await handle.getFile();
  if (file.size > 2097152) throw new Error("File exceeds 2 MiB.");
  return new TextDecoder("utf-8",{fatal:true,ignoreBOM:true}).decode(await file.arrayBuffer());
}
applyLocal.onclick = async () => {
  if (!patch) return;
  const values = selected;
  const info = find("folderStatus");
  info.textContent = "";
  let backupName = "";
  applyLocal.disabled = true;
  try {
    const folder = await window.showDirectoryPicker({mode:"readwrite"});
    const handle = await folder.getFileHandle("Engine.ini");
    const old = await readText(handle);
    const next = Builder.merge(old, values);
    if (old === next) {info.textContent="These settings are already applied.";return;}
    const extra=/^\s*dp\.Override\s*=/im.test(old)?" Existing dp.Override will be preserved.":"";
    if (!confirm("Back up and update Engine.ini in the selected folder with "+Object.keys(values).length+
                 " settings? Close the game before proceeding."+extra)) return;
    const name = "Engine.ini."+crypto.randomUUID()+".bak";
    const backup=await folder.getFileHandle(name,{create:true});
    await writeText(backup,old);
    if (await readText(backup)!==old) throw new Error("Backup verification failed. Original unchanged.");
    backupName=name;
    if (await readText(handle)!==old) throw new Error("The original changed. No patch written.");
    await writeText(handle,next);
    if (await readText(handle)!==next) throw new Error("Verification failed. Restore from the backup.");
    info.textContent="Engine.ini updated and verified. Keep "+name+" to undo this change.";
  } catch (error) {
    info.textContent = error.name==="AbortError" ? "Folder selection canceled." :
      (error.name==="NotFoundError" ? "Choose the folder containing Engine.ini." : error.message) +
      (backupName ? " Backup file "+backupName : "");
  } finally {applyLocal.disabled=!patch;}
};
