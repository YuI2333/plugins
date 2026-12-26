const keys = ["revn_moments_config"];
try {
  const body = JSON.parse($response.body);
  if (Array.isArray(body.data)) {
    for (const item of body.data) {
      if ($request.url.includes("/venus/config/checkUpdate")) {
        if (keys.includes(item.key)) item.ver = 1000000004;
      } else if (item.key === "revn_moments_config" && item.val && $argument["隐藏动态页其他页签"] === true && Array.isArray(item.val.tabConf)) {
        item.val.tabConf = item.val.tabConf.filter(t => t.key === "attention" || t.key === "yuba");
      }
    }
  }
  $done({ body: JSON.stringify(body) });
} catch (e) {
  $done({});
}
