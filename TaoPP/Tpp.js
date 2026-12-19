// 更新日期：2026-12-20 07:00:00
(() => {
  const body = $response.body;
  if (!body) {
    $done({});
    return;
  }

  const url = $request?.url || "";

  const HOME_KEEP_IDS = new Set([
    "alipay_life_search_component",                   // 顶部搜索栏
    "alipay_life_ball_component",                     // 功能图标区
    "alipay_life_grabticket_notice",                  // 抢票提醒（无预约时不显示）
    "alipay_life_now_film_component_with_buy_button", // 热映影片
    "alipay_life_preview_video",                      // 新热预告
    "alipay_life_soon_film_component",                // 即将上映
    "alipay_life_show_rank_component"                 // 新片想看榜
  ]);

  const CINEMA_KEEP_IDS = new Set([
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

  // 1. 首页主体净化
  const handleHome = (data) => {
    if (!Array.isArray(data?.layers)) return false;

    data.layers = data.layers.filter((layer) => {
      if (!Array.isArray(layer?.sections)) return true;

      layer.sections = layer.sections.filter((section) =>
        HOME_KEEP_IDS.has(section?.componentId)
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

        // 移除影片海报角标（想看有礼、快闪红包、特惠、制式）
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

    return true;
  };

  // 2. 首页底部推荐流清空（保留组件外壳避免报错页）
  const handleHomeFeed = (data) => {
    if (!Array.isArray(data?.layers)) return false;

    for (const layer of data.layers) {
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

    return true;
  };

  // 3. 影院列表页净化
  const handleCinemaTab = (data) => {
    if (!Array.isArray(data?.layers)) return false;

    data.layers = data.layers.filter((layer) => {
      if (!Array.isArray(layer?.sections)) return true;

      layer.sections = layer.sections.filter((section) =>
        CINEMA_KEEP_IDS.has(section?.componentId)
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
                cinema.supportList = cinema.supportList.filter((tag) => {
                  const type = String(tag?.tagType ?? "");
                  return type !== "2" && type !== "4";
                });
              }
            }
          }
        }
      }

      return layer.sections.length > 0;
    });

    return true;
  };

  // 4. 影院排期页净化
  const handleCinemaSchedules = (rv) => {
    if (!rv || typeof rv !== "object") return false;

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
      rv.cinemaVo.supportList = rv.cinemaVo.supportList.filter((item) => {
        const code = String(item?.code ?? "");
        return code !== "21" && code !== "3";
      });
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

    return true;
  };

  // 5. 影院小食模块清空
  const handleCinemaSales = (rv) => {
    if (!rv || typeof rv !== "object") return false;

    rv.activityVos = [];
    rv.saleList = [];
    rv.saleCount = "0";
    rv.hasMore = "0";
    delete rv.maxCouponDiscount;
    delete rv.saleModule;
    delete rv.subTitle;
    delete rv.url;

    return true;
  };

  // 6. 我的页资料净化（会员中心横幅、优惠券与权益卡）
  const handleUserProfile = (rv) => {
    if (!rv || typeof rv !== "object") return false;

    // 移除大麦VIP会员中心横幅及积分过期引导
    delete rv.pfMemberBanner;
    delete rv.pfMemberIdentity;
    delete rv.descUrl;
    delete rv.alertDesc;

    // 移除优惠券与权益卡数据及推广文案
    rv.showChargeCard = "false";
    rv.hasAlipayCoupon = "false";
    delete rv.chargeCardUrl;
    delete rv.profitDesc;
    delete rv.profitDiscount;
    delete rv.profitDiscountNew;
    delete rv.promotionDesc;
    delete rv.usableVoucherCount;
    delete rv.myMcardCount;

    return true;
  };

  // 7. 我的页服务菜单精简（仅保留在线客服）
  const handleMineService = (data) => {
    if (!Array.isArray(data?.returnValue)) return false;

    data.returnValue = data.returnValue.filter((item) =>
      String(item?.desc ?? "").includes("客服")
    );

    return true;
  };

  try {
    const obj = JSON.parse(body);
    const api = (obj?.api || "").toLowerCase();
    let modified = false;

    if (api === "mtop.film.life.aristotle.get") {
      if (url.includes("alipay_life_home")) {
        modified = handleHome(obj.data);
      } else if (url.includes("alipay_local_life_feed")) {
        modified = handleHomeFeed(obj.data);
      } else if (url.includes("alipay_life_cinema_tab")) {
        modified = handleCinemaTab(obj.data);
      }
    } else if (api === "mtop.film.mtopscheduleapi.getnewcinemaschedules") {
      modified = handleCinemaSchedules(obj?.data?.returnValue);
    } else if (api === "mtop.film.mtopscheduleapi.getcinemasales") {
      modified = handleCinemaSales(obj?.data?.returnValue);
    } else if (api === "mtop.film.mtopuserapi.getminiuserprofile") {
      modified = handleUserProfile(obj?.data?.returnValue);
    } else if (
      api === "mtop.film.mtopindependentadvertiseapi.querycmsadvertise" &&
      url.includes("local_mine_service")
    ) {
      modified = handleMineService(obj?.data);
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