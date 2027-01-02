// 更新日期：2026-12-29
// JDLiveHide.js — 京东商品页隐藏直播讲解及视频小窗浮窗
(function () {
  try {
    const body = typeof $response !== "undefined" && $response && typeof $response.body === "string" ? $response.body : "";
    if (body.length < 10 || !/"(?:liveInfo|compactVideo)"\s*:/.test(body)) return $done({});
    const obj = JSON.parse(body);
    if (!obj || typeof obj !== "object" || !Array.isArray(obj.mergePatches)) return $done({});
    let changed = false;
    for (const item of obj.mergePatches) {
      if (item && item.data && typeof item.data === "object") {
        if ("liveInfo" in item.data) {
          delete item.data.liveInfo;
          changed = true;
        }
        if ("compactVideo" in item.data) {
          delete item.data.compactVideo;
          changed = true;
        }
      }
    }
    return $done(changed ? { body: JSON.stringify(obj) } : {});
  } catch (_) {
    return $done({});
  }
})();