// 更新日期：2026-12-20 00:02:00
(() => {
  const body = $response.body;
  if (!body) {
    $done({});
    return;
  }

  const url = $request?.url || "";

  const homeKeepIds = new Set([
    "alipay_life_search_component",                   // 顶部搜索栏
    "alipay_life_ball_component",                     // 功能图标区
    "alipay_life_grabticket_notice",                  // 抢票提醒（无预约时不显示）
    "alipay_life_now_film_component_with_buy_button", // 热映影片
    "alipay_life_preview_video",                      // 新热预告
    "alipay_life_soon_film_component",                // 即将上映
    "alipay_life_show_rank_component"                 // 新片想看榜
  ]);

  const cinemaKeepIds = new Set([
    "alipay_life_cinema_list" // 影院列表
  ]);

  const cleanShow = (show) => {
    if (!show || typeof show !== "object") return;
    if ("hasLottery" in show) show.hasLottery = "0";
    if ("showLottery" in show) show.showLottery = "0";
    delete show.flashCoupon;
    delete show.discountTags;
    delete show.promoInfo;
    delete show.showMark;
  };

  try {
    const obj = JSON.parse(body);
    const api = (obj?.api || "").toLowerCase();
    let modified = false;

    // 1. 首页、首页底部推荐流 & 影院列表页
    if (api === "mtop.film.life.aristotle.get" && Array.isArray(obj?.data?.layers)) {
      const isHome = url.includes("alipay_life_home");
      const isCinemaTab = url.includes("alipay_life_cinema_tab");
      const isHomeFeed = url.includes("alipay_local_life_feed");

      if (isHome) {
        obj.data.layers = obj.data.layers.filter((layer) => {
          if (!Array.isArray(layer?.sections)) return true;

          layer.sections = layer.sections.filter((section) =>
            homeKeepIds.has(section?.componentId)
          );

          for (const section of layer.sections) {
            // 清空搜索框滚动热词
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
                cleanShow(show);
              }
            }

            // 同步清理新热预告关联影片角标
            if (Array.isArray(section?.item?.videoList)) {
              for (const video of section.item.videoList) {
                cleanShow(video?.show);
              }
            }
          }

          return layer.sections.length > 0;
        });
        modified = true;
      } else if (isHomeFeed) {
        // 保留组件外壳，仅清空推荐流数据，避免触发“加载失败”兜底页
        for (const layer of obj.data.layers) {
          if (!Array.isArray(layer?.sections)) continue;
          for (const section of layer.sections) {
            if (
              section?.componentId === "alipay_life_feed_component" &&
              section?.item &&
              typeof section.item === "object"
            ) {
              section.item.feedData = [];
            }
          }
        }
        modified = true;
      } else if (isCinemaTab) {
        obj.data.layers = obj.data.layers.filter((layer) => {
          if (!Array.isArray(layer?.sections)) return true;

          layer.sections = layer.sections.filter((section) =>
            cinemaKeepIds.has(section?.componentId)
          );

          for (const section of layer.sections) {
            if (section?.componentId === "alipay_life_cinema_list" && section?.item) {
              if (Array.isArray(section.item.mCardBanners)) {
                section.item.mCardBanners = [];
              }
              if (Array.isArray(section.item.cinemas)) {
                for (const cinema of section.item.cinemas) {
                  if (Array.isArray(cinema?.supportList)) {
                    // 移除影城卡(2)与券包(4)营销标签
                    cinema.supportList = cinema.supportList.filter(
                      (tag) => String(tag?.tagType ?? "") !== "2" && String(tag?.tagType ?? "") !== "4"
                    );
                  }
                }
              }
            }
          }

          return layer.sections.length > 0;
        });
        modified = true;
      }
    }

    // 2. 影院排期页（去影城卡、影城券包、小食标识及“惠”角标）
    if (
      api === "mtop.film.mtopscheduleapi.getnewcinemaschedules" &&
      obj?.data?.returnValue
    ) {
      const rv = obj.data.returnValue;
      const removedAnnounceIds = new Set();

      if (Array.isArray(rv.announceVos)) {
        rv.announceVos = rv.announceVos.filter((item) => {
          const type = String(item?.type ?? "");
          const isCardOrCoupon = type === "0" || type === "-8";
          if (isCardOrCoupon && item?.announceId) {
            removedAnnounceIds.add(item.announceId);
          }
          return !isCardOrCoupon;
        });
      }

      delete rv.mCardItemVO;

      if (Array.isArray(rv.cinemaVo?.supportList)) {
        // 移除影城卡(21)与观影小食(3)标识
        rv.cinemaVo.supportList = rv.cinemaVo.supportList.filter(
          (item) => String(item?.code ?? "") !== "21" && String(item?.code ?? "") !== "3"
        );
      }

      if (rv.showScheduleMap && typeof rv.showScheduleMap === "object") {
        for (const dates of Object.values(rv.showScheduleMap)) {
          if (!Array.isArray(dates)) continue;
          for (const dateObj of dates) {
            if (!dateObj || typeof dateObj !== "object") continue;
            delete dateObj.activityTag;

            if (Array.isArray(dateObj.announceIds) && removedAnnounceIds.size > 0) {
              dateObj.announceIds = dateObj.announceIds.filter(
                (id) => !removedAnnounceIds.has(id)
              );
            }

            if (Array.isArray(dateObj.scheduleVos)) {
              for (const schedule of dateObj.scheduleVos) {
                if (schedule?.scheduleTag && typeof schedule.scheduleTag === "object") {
                  delete schedule.scheduleTag.tinyTag;
                  delete schedule.scheduleTag.cardActivityTag;
                  delete schedule.scheduleTag.firstOrderActivityTag;
                  delete schedule.scheduleTag.cardDiscountTag;
                }
              }
            }
          }
        }
      }

      // 同步清理排期页影片列表中的活动角标
      if (Array.isArray(rv.showVos)) {
        for (const show of rv.showVos) {
          if (show && typeof show === "object") {
            delete show.activityTag;
            delete show.tinyTag;
            delete show.discountTags;
            delete show.promoInfo;
            delete show.flashCoupon;
          }
        }
      }

      modified = true;
    }

    // 3. 影院小食接口（去“2元券”角标及底部小食列表）
    if (
      api === "mtop.film.mtopscheduleapi.getcinemasales" &&
      obj?.data?.returnValue
    ) {
      const rv = obj.data.returnValue;
      rv.activityVos = [];
      rv.saleList = [];
      rv.saleCount = "0";
      rv.hasMore = "0";
      delete rv.maxCouponDiscount;
      delete rv.saleModule;
      delete rv.subTitle;
      delete rv.url;
      modified = true;
    }

    if (modified) {
      $done({ body: JSON.stringify(obj) });
      return;
    }
  } catch (e) {
    console.log(`[淘票票去广告] JSON 解析异常: ${e}`);
  }

  $done({});
})();