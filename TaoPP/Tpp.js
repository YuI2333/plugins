// 更新日期：2026-12-20 07:36:00
(() => {
  const body = $response.body;
  if (!body) {
    $done({});
    return;
  }

  const url = $request?.url || "";

  // 电影详情页 H5 注入脚本：兜底隐藏影评左下角“有帮助”按钮（保留右侧点赞与评论对齐）
  if (/^https?:\/\/m\.taopiaopiao\.com\/movies\/detail\.html(?:\?|$)/i.test(url)) {
    const injectScript = `<script>(function(){const RE=/^有帮助(?:\\s*\\d+)?$/;const check=(el)=>{if(!el||el.nodeType!==1)return;const text=(el.textContent||"").trim();if(!text||!RE.test(text))return;let target=el;while(target.parentElement&&target.parentElement!==document.body){const p=target.parentElement;if((p.textContent||"").trim()!==text||p.children.length>2)break;const r=p.getBoundingClientRect();if(r.width>150||r.height>44)break;target=p;}if(target.dataset.tppHidden)return;target.dataset.tppHidden="1";target.style.setProperty("visibility","hidden","important");target.style.setProperty("pointer-events","none","important");};const hide=(root)=>{if(!root||root.nodeType!==1)return;check(root);root.querySelectorAll("button,a,div,span").forEach(check);};const run=()=>hide(document.body);const mo=new MutationObserver((mutations)=>{for(const m of mutations){for(const n of m.addedNodes){if(n.nodeType===1)hide(n);}}});const start=()=>{if(document.body){run();mo.observe(document.body,{childList:true,subtree:true});}else{setTimeout(start,50);}};if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",start,{once:true});}else{start();}})();</script>`;
    if (body.includes("</body>")) {
      $done({ body: body.replace("</body>", `${injectScript}</body>`) });
      return;
    }
    $done({});
    return;
  }

  const HOME_KEEP_IDS = new Set([
    "alipay_life_search_component",                   // 顶部搜索栏
    "alipay_life_ball_component",                     // 功能图标区
    "alipay_life_grabticket_notice",                  // 抢票提醒（无预约时不显示）
    "alipay_life_now_film_component_with_buy_button", // 热映影片
    "alipay_life_preview_video",                      // 新热预告
    "alipay_life_soon_film_component",                // 即将上映
    "alipay_life_show_rank_component",                // 新片想看榜
    "local_life_home_must_see_performance"            // 必看演出
  ]);

  const CINEMA_KEEP_IDS = new Set([
    "alipay_life_cinema_list" // 影院列表
  ]);

  const SHOW_DETAIL_REMOVE_IDS = new Set([
    "tpp_details_want_tag",          // 想看推广提示条
    "pioneer_show_detail_operating", // 中部云包场、快闪红包
    "tpp_banner_loop",               // 评分下方活动横幅、影评区观影权益包横幅
    "tpp_details_show_ticket",       // 购票可得电子纪念票
    "tpp_details_new_publicity"      // 底部云包场、快闪红包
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

        if (Array.isArray(section?.item?.showList)) {
          for (const show of section.item.showList) {
            cleanShow(show);
          }
        }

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

  // 2. 首页底部推荐流清空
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

  // 4. 电影详情页净化
  const cleanDetailNodes = (nodes) => {
    if (!Array.isArray(nodes)) return nodes;

    return nodes.filter((node) => {
      const compId = node?.data?.componentId;
      if (compId && SHOW_DETAIL_REMOVE_IDS.has(compId)) {
        return false;
      }

      // 影片头部信息：移除“想看”按钮领券/有礼角标
      if (compId === "tpp_details_show_info" && Array.isArray(node.nodes)) {
        for (const child of node.nodes) {
          if (String(child?.type ?? "") === "5040" && child?.data && typeof child.data === "object") {
            const info = child.data;
            if ("hasLottery" in info) info.hasLottery = "0";
            if ("showLottery" in info) info.showLottery = "0";
            if ("spmHasGift" in info) info.spmHasGift = "0";
            if ("spmHasDispatchIcon" in info) info.spmHasDispatchIcon = "0";
            delete info.favorGuide;
            delete info.wantGift;
            delete info.giftInfo;
            delete info.wantTag;
            delete info.lotteryInfo;
            delete info.flashCoupon;
            delete info.discountTags;
            delete info.promoInfo;
          }
        }
        return true;
      }

      // 导航栏标签：去掉“推荐”按钮
      if (compId === "tpp_details_show_tab" && Array.isArray(node.nodes)) {
        for (const child of node.nodes) {
          if (String(child?.type ?? "") === "5046" && Array.isArray(child?.data?.tabs)) {
            child.data.tabs = child.data.tabs.filter(
              (tab) => String(tab?.barType ?? "") !== "3" && String(tab?.text ?? "") !== "推荐"
            );
          }
        }
        return true;
      }

      // 影评区处理：去大麦VIP筛选、去会员勋章、去有帮助计数
      if (compId === "tpp_details_comment" && Array.isArray(node.nodes)) {
        for (const child of node.nodes) {
          if (String(child?.type ?? "") === "5054" && Array.isArray(child?.data?.tabs)) {
            child.data.tabs = child.data.tabs.filter(
              (tab) => String(tab?.code ?? "").toUpperCase() !== "UNION_VIP"
            );
          }

          if (String(child?.type ?? "") === "5055" && child?.data && typeof child.data === "object") {
            const c = child.data;
            delete c.unionMemberLevel;
            delete c.unionMemberScore;
            delete c.memberVersion;
            delete c.userLevel;
            delete c.levelName;
            delete c.helpCount;
            delete c.isHelp;
            delete c.spmHelp;

            if (c.userVO && typeof c.userVO === "object") {
              delete c.userVO.unionMemberLevel;
              delete c.userVO.unionMemberScore;
              delete c.userVO.memberVersion;
              delete c.userVO.userLevel;
            }
          }
        }
        return true;
      }

      // 深度影评处理：去除“特约”角标
      if (compId === "tpp_details_depth_comment" && Array.isArray(node.nodes)) {
        for (const child of node.nodes) {
          if (
            String(child?.type ?? "") === "5058" &&
            child?.data?.mediaResult &&
            typeof child.data.mediaResult === "object"
          ) {
            child.data.mediaResult.roleTypeTagIcon = "";
          }
        }
        return true;
      }

      // 递归清理容器节点，移除已清空的父层避免留白
      if (Array.isArray(node?.nodes)) {
        node.nodes = cleanDetailNodes(node.nodes);
        if (!compId && node.nodes.length === 0) {
          return false;
        }
      }

      return true;
    });
  };

  const handleShowDetail = (data) => {
    if (!data || typeof data !== "object") return false;

    // 去除顶部预告片播放器及吸顶栏想看角标
    if (data?.data?.top && typeof data.data.top === "object") {
      delete data.data.top.topVideoVO;
      delete data.data.top.videoId;
      data.data.top.videoList = [];
      if (data.data.top.guideVO && typeof data.data.top.guideVO === "object") {
        data.data.top.guideVO.hasLottery = "0";
        delete data.data.top.guideVO.favorGuide;
      }
    }

    // 净化底部购票栏（去头像、红包动画、红包提示，去“特惠”二字）
    if (data?.data?.bottom && typeof data.data.bottom === "object") {
      const bottom = data.data.bottom;
      delete bottom.tips;
      delete bottom.flashCouponVO;
      if ("fastPackTag" in bottom) bottom.fastPackTag = "0";
      if ("hasLottery" in bottom) bottom.hasLottery = "0";
      if (typeof bottom.buttonTitle === "string") {
        bottom.buttonTitle = bottom.buttonTitle.replace(/特惠/g, "");
      }
    }

    if (Array.isArray(data.nodes)) {
      data.nodes = cleanDetailNodes(data.nodes);
    }

    return true;
  };

  // 5. 影院排期页净化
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

  // 6. 影院小食模块清空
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

  // 7. 我的页资料净化
  const handleUserProfile = (rv) => {
    if (!rv || typeof rv !== "object") return false;

    delete rv.pfMemberBanner;
    delete rv.pfMemberIdentity;
    delete rv.descUrl;
    delete rv.alertDesc;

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

  // 8. 我的页服务菜单精简（仅保留在线客服）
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
      } else if (url.includes("tpp_show_detail")) {
        modified = handleShowDetail(obj.data);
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
    } else if (api === "mtop.film.mtopinteractionapi.querytinyredpacketnologin") {
      if (obj?.data && typeof obj.data === "object") {
        delete obj.data.returnValue;
        modified = true;
      }
    } else if (api === "mtop.film.mtopcyclediscountapi.getcouponnotify") {
      if (obj?.data && typeof obj.data === "object") {
        obj.data.returnValue = [];
        modified = true;
      }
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