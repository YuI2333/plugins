// 更新日期：2026-12-08 20:19:00
// JDLiveHide.js — 京东商品页隐藏直播讲解及直播营销浮窗
(function () {
  try {
    const body = typeof $response !== "undefined" && $response && typeof $response.body === "string" ? $response.body : "";
    if (body.length < 10 || !/"liveInfo"\s*:/.test(body)) return $done({});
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
  } catch (_) {
    return $done({});
  }
})();