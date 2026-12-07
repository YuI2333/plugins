// 更新日期：2026-12-07 04:07
// JDLiveHide.js — 京东商品页隐藏直播讲解浮窗
(function () {
  try {
    const body = typeof $response !== "undefined" && $response && typeof $response.body === "string" ? $response.body : "";
    if (body.length < 10 || !/"liveInfo"\s*:/.test(body)) return $done({});
    const obj = JSON.parse(body);
    if (!obj || typeof obj !== "object" || !Array.isArray(obj.mergePatches)) return $done({});
    let changed = false;
    for (const item of obj.mergePatches) {
      const li = item && item.data && item.data.liveInfo;
      if (!li || typeof li !== "object") continue;
      const text = li.controlByLiveIcon && li.controlByLiveIcon.newfloatMsg && li.controlByLiveIcon.newfloatMsg.text;
      if (text === "直播讲解" || li.firstFloatMsg === "直播讲解") {
        delete item.data.liveInfo;
        changed = true;
      }
    }
    return $done(changed ? { body: JSON.stringify(obj) } : {});
  } catch (_) {
    return $done({});
  }
})();