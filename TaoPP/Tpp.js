// 更新日期：2026-12-19 23:42:00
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
      "alipay_life_banner_component",         // 顶部滚动播放横幅
      "local_life_home_left_card",            // 热映单片
      "local_life_home_right_card",           // 演出秒杀
      "local_life_home_market_card",          // 营销入口横向卡片
      "alipay_life_88_vip_tag",               // 88VIP 标签
      "alipay_life_newuser_red_packet_icon",  // 新人红包图标
      "alipay_life_new_user_gift_component"   // 新人礼包组件
    ]);

    if (Array.isArray(obj?.data?.layers)) {
      obj.data.layers = obj.data.layers.filter((layer) => {
        if (!Array.isArray(layer?.sections)) return true;

        layer.sections = layer.sections.filter(
          (section) => !removeIds.has(section?.componentId)
        );

        for (const section of layer.sections) {
          // 清空搜索框热词
          if (
            section?.componentId === "alipay_life_search_component" &&
            Array.isArray(section?.item?.result)
          ) {
            for (const item of section.item.result) {
              if (item && typeof item === "object") {
                item.searchShade = "";
                delete item.searchShadeUrl;
                item.searchShadeDetailList = [];
              }
            }
          }

          // 移除电影缩略图角标（想看有礼、快闪红包、特惠、放映制式）
          if (Array.isArray(section?.item?.showList)) {
            for (const show of section.item.showList) {
              if (show && typeof show === "object") {
                if ("hasLottery" in show) show.hasLottery = "0";
                if ("showLottery" in show) show.showLottery = "0";
                delete show.flashCoupon;
                delete show.discountTags;
                delete show.promoInfo;
                delete show.showMark;
              }
            }
          }
        }

        return layer.sections.length > 0;
      });

      $done({ body: JSON.stringify(obj) });
      return;
    }
  } catch (e) {
    console.log(`[淘票票去广告] JSON 解析异常: ${e}`);
  }

  $done({});
})();