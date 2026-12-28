/* Static renderer patches. Device selection recommends a budget, never a GPU override. */
const Builder = (() => {
  const presets = {
    auto: ["Universal", "Only the optimization passes below. Keeps your existing quality choices outside those passes."],
    "low-a": ["Low · A", "Light filtering and fewer effects. Keeps low quality screen-space reflections."],
    "low-b": ["Low · B", "The leanest base. Disables standard shadows and screen-space reflections."],
    mid: ["Mid-range", "Moderate effects, 4× filtering and two shadow cascades. A starting point for mid-range chips."],
    lite: ["Flagship Lite", "8× filtering and more detailed reflections. A lighter alternative to Flagship."],
    flagship: ["Flagship", "16× filtering, higher effects quality and up to four cascades. Watch heat and frame times."],
  };
  const devices = [
    ["Automatic profile", [
      ["universal", "Other / unknown Android device", "auto"],
    ]],
    ["MediaTek · Dimensity", [
      ["g610", "Mali-G610 / G61x · Dimensity 7200 series", "mid"],
      ["mt-entry", "Dimensity 6000 series", "low-b"],
      ["mt-low", "Dimensity 7000 series · other", "low-a"],
      ["mt-mid", "Dimensity 8000 / 8100 / 8200 / 8300 / 8400", "mid"],
      ["mt-high", "Dimensity 9000 / 9200 series", "mid"],
      ["mt-lite", "Dimensity 9300 series", "lite"],
      ["mt-top", "Dimensity 9400 / 9500 series", "flagship"],
      ["mt-other", "Other MediaTek / Mali / Immortalis", "auto"],
    ]],
    ["Qualcomm · Snapdragon", [
      ["sd-low", "Snapdragon 4 / 6 series", "low-b"],
      ["sd7", "Snapdragon 7 series", "low-a"],
      ["sd8", "Snapdragon 870 / 888 / 8 Gen 1 / 8+ Gen 1", "low-a"],
      ["sd-mid", "Snapdragon 8 Gen 2 / 8s Gen 3", "mid"],
      ["sd-lite", "Snapdragon 8 Gen 3 / 8s Gen 4", "lite"],
      ["sd-elite", "Snapdragon 8 Elite / 8 Elite Gen 5", "flagship"],
      ["sd825", "Adreno 825", "lite"],
      ["sd830", "Adreno 830 / 840", "flagship"],
      ["sd-other", "Other Snapdragon / Adreno", "auto"],
    ]],
    ["Samsung · Exynos", [
      ["ex-low", "Exynos 1280 / 1380 / 1480", "low-a"],
      ["ex-mid", "Exynos 2100 / 2200 / 2400 / 2500", "mid"],
      ["ex-other", "Other Exynos / Xclipse", "auto"],
    ]],
    ["Other Android", [
      ["tensor", "Tensor G1 / G2 / G3 / G4 / G5", "auto"],
      ["kirin", "Kirin / other GPU", "auto"],
    ]],
  ];
  const path = "UE4Game/Client/Client/Saved/Config/Android/Engine.ini";
  const start = "; WuWa generator begin", end = "; WuWa generator end", paused = "; WuWa generator original | ";
  function settings(preset, first, second) {
    if (!Object.hasOwn(presets, preset)) throw new Error("Unknown preset");
    const values = {...CATALOG.presets[preset]};
    if (first) Object.assign(values, CATALOG.first);
    if (second) Object.assign(values, CATALOG.second);
    return values;
  }
  function ini(values) {
    const entries = Object.entries(values);
    if (!entries.length) throw new Error("Select a base or an optimization pass.");
    return "[ConsoleVariables]\n" + entries.map(([key,value]) => key+"="+value).join("\n") + "\n";
  }
  function merge(text, values) {
    const bom = text.startsWith("\uFEFF") ? "\uFEFF" : "";
    const nl = text.includes("\r\n") ? "\r\n" : "\n";
    const lines = text.slice(bom.length).replaceAll("\r\n","\n").split("\n");
    if (text.includes("\0") || (text && !lines.some(l => /^\[[^\]]+\]$/.test(l.trim()))))
      throw new Error("Select a UTF-8 Engine.ini with section headers.");
    const clean = [], out = [];
    let inside = false, seen = false, found = false;
    for (let line of lines) {
      if (line === start) {
        if (seen) throw new Error("Multiple managed blocks. Check the source file.");
        inside = seen = true;
      } else if (line === end) {
        if (!inside) throw new Error("Broken managed block.");
        inside = false;
      } else if (!inside) clean.push(line.startsWith(paused) ? line.slice(paused.length) : line);
    }
    if (inside) throw new Error("Incomplete managed block.");
    const keys = new Set(Object.keys(values).map(k => k.toLowerCase()));
    const block = [start,...ini(values).trim().split("\n").slice(1),end];
    for (const line of clean) {
      if (line.trim().toLowerCase() === "[consolevariables]") {
        if (found) throw new Error("Multiple ConsoleVariables sections. Merge manually.");
        out.push(line,...block);
        found = true;
      } else {
        const index = line.indexOf("=");
        out.push(index > 0 && keys.has(line.slice(0,index).trim().toLowerCase()) ? paused+line : line);
      }
    }
    if (!found) {
      if (out.length === 1 && !out[0]) out.pop();
      if (out.at(-1)) out.push("");
      out.push("[ConsoleVariables]",...block,"");
    }
    return bom + out.join(nl);
  }
  // Store small, fixed-name UTF-8 files as ZIP entries without third-party code.
  function zip(files) {
    const bytes = new TextEncoder();
    const u16 = n => [n & 255, n >>> 8 & 255];
    const u32 = n => [...u16(n), ...u16(n >>> 16)];
    const local = [], central = [];
    let offset=0, directory=0;
    for (const [name, text] of Object.entries(files)) {
      const n=bytes.encode(name), body=bytes.encode(text);
      let crc=-1;
      for (const byte of body) {
        crc ^= byte;
        for (let j=0;j<8;j++) crc=(crc>>>1)^((crc&1)?0xedb88320:0);
      }
      const fields=[...u16(20),...u16(2048),0,0,0,0,33,0,...u32(~crc),...u32(body.length),
                    ...u32(body.length),...u16(n.length),0,0];
      const head=Uint8Array.from([80,75,3,4,...fields,...n]);
      const entry=Uint8Array.from([80,75,1,2,20,0,...fields,...new Array(10).fill(0),...u32(offset),...n]);
      local.push(head,body); central.push(entry);
      offset+=head.length+body.length; directory+=entry.length;
    }
    const tail=Uint8Array.from([80,75,5,6,0,0,0,0,...u16(central.length),...u16(central.length),
                                ...u32(directory),...u32(offset),0,0]);
    return new Blob([...local,...central,tail],{type:"application/zip"});
  }
  function bundle(values, label) {
    return zip({[path]:ini(values), "apply.py":CATALOG.installer,
      "README.txt":[
        "WuWa Android • "+label,
        "Unofficial settings for the global 4.0 client. No FPS guarantee.",
        "Modding community — https://discord.gg/BbTHFQVJ4",
        "",
        "1. Extract this ZIP into its own folder on your PC. Quit WuWa.",
        "2. Connect one Android device with authorized USB debugging and ADB on PATH.",
        "3. From the extracted folder run python apply.py --dry-run, then python apply.py.",
        "   Use Python 3.9 or later. On Linux or macOS the command may be python3.",
        "4. Review the prompt. YES backs up your file locally and applies the patch.",
        "5. Keep the private backup. To undo, close the game and run",
        "   python apply.py --restore backup-FOLDER (substitute the printed folder name).",
        "",
        "Without ADB, merge the listed keys into Engine.ini under [ConsoleVariables].",
        "The relative path below begins inside Android/data/com.kurogame.wutheringwaves.global/files/.",
        path,
        "Do not replace a populated Engine.ini with this minimal patch. Keep your original.",
        "This patch leaves existing profile overrides in place. Check older mod files for",
        "dp.Override and -DeviceProfile before using them on another GPU.",
        "The ZIP contains the selected patch only. A local import stays on your device.",
      ].join("\n")+"\n"});
  }
  return {devices,presets,settings,ini,merge,zip,bundle,path};
})();
