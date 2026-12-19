(() => {
  const body = $response.body;
  if (!body) {
    $done({});
    return;
  }

  try {
    const obj = JSON.parse(body);
    const removeIds = new Set([
      "alipay_life_top_atmosphere_component", // 顶部抽奖横幅
      "alipay_life_banner_component"          // 顶部滚动播放横幅
    ]);

    if (obj?.data?.layers && Array.isArray(obj.data.layers)) {
      for (const layer of obj.data.layers) {
        if (Array.isArray(layer.sections)) {
          layer.sections = layer.sections.filter(
            (section) => !removeIds.has(section?.componentId)
          );
        }
      }
      $done({ body: JSON.stringify(obj) });
      return;
    }
  } catch (e) {
    console.log(`[淘票票去广告] JSON 解析异常: ${e}`);
  }

  $done({});
})();