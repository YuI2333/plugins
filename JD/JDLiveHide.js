// 更新日期：2026-12-08 04:04
// JDLiveHide.js — 京东商品页隐藏直播讲解及直播营销浮窗
(function () {
  function cutKey(text, key) {
    const m = new RegExp('"' + key + '"\\s*:\\s*\\{').exec(text);
    if (!m) return text;
    let i = m.index + m[0].length, depth = 1, inStr = false;
    for (; i < text.length && depth; i++) {
      const ch = text.charCodeAt(i);
      if (inStr) {
        if (ch === 92) i++;
        else if (ch === 34) inStr = false;
      } else if (ch === 34) {
        inStr = true;
      } else if (ch === 123) {
        depth++;
      } else if (ch === 125) {
        depth--;
      }
    }
    if (depth) return text;
    let a = m.index, b = i;
    let j = b;
    while (j < text.length && /\s/.test(text[j])) j++;
    if (text[j] === ",") {
      b = j + 1;
    } else {
      let k = a - 1;
      while (k >= 0 && /\s/.test(text[k])) k--;
      if (text[k] === ",") a = k;
      else if (!(text[k] === "{" && text[j] === "}")) return text;
    }
    return text.slice(0, a) + text.slice(b);
  }

  try {
    const url = typeof $request !== "undefined" && $request && $request.url ? $request.url : "";
    const body = typeof $response !== "undefined" && $response && typeof $response.body === "string" ? $response.body : "";
    if (body.length < 10) return $done({});

    const m = url.match(/[?&]functionId=([^&#]+)/);
    let fid = m ? m[1] : "";
    try { fid = decodeURIComponent(fid); } catch (_) {}

    if (fid === "wareBusiness") {
      let cur = body;
      for (let n = 0; n < 5; n++) {
        const next = cutKey(cur, "liveInfo");
        if (next === cur) break;
        cur = next;
      }
      return $done(cur === body ? {} : { body: cur });
    }

    if (fid === "asyncWare") {
      if (!/"liveInfo"\s*:/.test(body)) return $done({});
      const obj = JSON.parse(body);
      if (!obj || typeof obj !== "object" || !Array.isArray(obj.mergePatches)) return $done({});
      let changed = false;
      for (const item of obj.mergePatches) {
        if (item && item.data && typeof item.data === "object" && "liveInfo" in item.data) {
          delete item.data.liveInfo;
          changed = true;
        }
      }
      return $done(changed ? { body: JSON.stringify(obj) } : {});
    }

    return $done({});
  } catch (_) {
    return $done({});
  }
})();