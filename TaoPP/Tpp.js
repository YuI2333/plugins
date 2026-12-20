// 更新日期：2026-12-20 08:09:00
(() => {
  const body = $response.body;
  if (!body) {
    $done({});
    return;
  }

  const url = $request?.url || "";

  // 电影详情页 H5 注入脚本：隐藏影评“有帮助”按钮，并拦截点击“想看”后的已想看弹窗
  if (/^https?:\/\/m\.taopiaopiao\.com\/movies\/detail\.html(?:\?|$)/i.test(url)) {
    const injectScript = `<script>(function(){const HELP_RE=/^有帮助(?:\\s*\\d+)?$/;const MODAL_KW=/上映|提醒|通知|隐私|公开|可见|领券|活动|优惠|知道了|同步|仅自己|隐身|第\\s*\\d+/;const isPage=(el)=>!el||el===document.body||el===document.documentElement||el.id==="root"||!!el.querySelector("#root");const isMain=(t)=>t.includes("剧情简介")||t.includes("演职人员");const checkHelp=(el)=>{if(!el||el.nodeType!==1)return;const t=(el.textContent||"").trim();if(!t||!HELP_RE.test(t))return;let target=el;while(target.parentElement&&target.parentElement!==document.body){const p=target.parentElement;if((p.textContent||"").trim()!==t||p.children.length>2)break;const r=p.getBoundingClientRect();if(r.width>150||r.height>44)break;target=p;}if(target.dataset.tppHidden)return;target.dataset.tppHidden="1";target.style.setProperty("visibility","hidden","important");target.style.setProperty("pointer-events","none","important");};const unlockScroll=()=>{if(document.body&&getComputedStyle(document.body).overflow==="hidden")document.body.style.overflow="";if(document.documentElement&&getComputedStyle(document.documentElement).overflow==="hidden")document.documentElement.style.overflow="";};const hideMaskSibling=(el)=>{[el.previousElementSibling,el.nextElementSibling].forEach((s)=>{if(!s||s.nodeType!==1||isPage(s)||(s.textContent||"").trim())return;const st=getComputedStyle(s);if(st.position!=="fixed"||st.display==="none")return;const r=s.getBoundingClientRect();if(r.width>=(window.innerWidth||375)*0.8&&r.height>=(window.innerHeight||667)*0.5){s.style.setProperty("display","none","important");s.style.setProperty("pointer-events","none","important");}});};const checkWantModal=(el)=>{if(!el||el.nodeType!==1||el.tagName==="SPAN"||el.tagName==="A"||el.tagName==="BUTTON"||isPage(el))return;const t=(el.textContent||"").trim();if(t.length<3||t.length>350||isMain(t))return;if(!t.includes("已想看")&&!t.includes("想看成功")&&!t.includes("隐身想看"))return;const st=getComputedStyle(el);if(st.display==="none"||st.visibility==="hidden")return;if(st.position!=="fixed"&&st.position!=="absolute")return;const r=el.getBoundingClientRect();const vw=window.innerWidth||375,vh=window.innerHeight||667;const isOverlay=st.position==="fixed"&&r.width>=vw*0.8&&r.height>=vh*0.5;const isDialog=r.width>=vw*0.55&&r.height>=150&&MODAL_KW.test(t);if(!isOverlay&&!isDialog)return;let root=el;while(root.parentElement&&!isPage(root.parentElement)&&root.parentElement.id!=="ReactAddRoot"){const p=root.parentElement;const pt=(p.textContent||"").trim();if(pt.length>350||isMain(pt))break;root=p;}root.style.setProperty("display","none","important");root.style.setProperty("visibility","hidden","important");root.style.setProperty("pointer-events","none","important");hideMaskSibling(root);unlockScroll();if(!root.dataset.tppClosed){root.dataset.tppClosed="1";const closeBtn=root.querySelector('[class*="close"],[aria-label*="关闭"]');if(closeBtn){const ct=(closeBtn.textContent||"").trim();if(!ct||ct==="×"||ct==="✕"||ct==="关闭"){setTimeout(()=>{try{closeBtn.click();}catch(_){}unlockScroll();},30);}}else{setTimeout(unlockScroll,50);}setTimeout(()=>{try{delete root.dataset.tppClosed;}catch(_){}},300);}};const scan=(root)=>{if(!root||root.nodeType!==1)return;checkHelp(root);checkWantModal(root);root.querySelectorAll("button,a,div,span").forEach((n)=>{checkHelp(n);checkWantModal(n);});};const run=()=>scan(document.body);const mo=new MutationObserver((mutations)=>{for(const m of mutations){if(m.type==="attributes"){if(m.target&&m.target.nodeType===1)checkWantModal(m.target);continue;}for(const n of m.addedNodes){if(n.nodeType===1)scan(n);}}});const start=()=>{if(document.body){run();mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["style","class"]});}else{setTimeout(start,50);}};if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",start,{once:true});}else{start();}})();</script>`;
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
    "alipay_life_show_rank_component"                 // 新片想看榜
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

  const CINEMA_MARKETING_TAG_TYPES = new Set([
    "2",  // 影城卡
    "4",  // 券包
    "14", // 小食券
    "21"  // 特惠
  ]);

  const cleanShow = (show) => {
    if (!show || typeof show !== "object") return;
    if ("hasLottery" in show) show.hasLottery = "0";
    if ("showLottery" in show) show.showLottery = "0";
    delete show.wantShowLotteryInfo;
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
                cinema.supportList = cinema.supportList.filter(
                  (tag) => !CINEMA_MARKETING_TAG_TYPES.has(String(tag?.tagType ?? ""))
                );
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
            delete info.wantShowLotteryInfo;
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
      delete data.data.top.wantShowLotteryInfo;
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
      delete bottom.wantShowLotteryInfo;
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

  // 5. 选影院页净化（去快闪红包横幅、去影院营销标签）
  const handleCinemaListInPage = (rv) => {
    if (!rv || typeof rv !== "object") return false;

    if (Array.isArray(rv.activityBanners)) {
      rv.activityBanners = [];
    }
    if (Array.isArray(rv.mCardBanners)) {
      rv.mCardBanners = [];
    }

    if (Array.isArray(rv.cinemas)) {
      for (const cinema of rv.cinemas) {
        if (Array.isArray(cinema?.supportList)) {
          cinema.supportList = cinema.supportList.filter(
            (tag) => !CINEMA_MARKETING_TAG_TYPES.has(String(tag?.tagType ?? ""))
          );
        }
      }
    }

    return true;
  };

  // 6. 影院排期页净化
  const handleCinemaSchedules = (rv) => {
    if (!rv || typeof rv !== "object") return false;

    const removedAnnounceIds = new Set();

    // 过滤影城卡、券包及日期下方优惠领券条
    if (Array.isArray(rv.announceVos)) {
      rv.announceVos = rv.announceVos.filter((item) => {
        const type = String(item?.type ?? "");
        const isRemoved = type === "0" || type === "-8" || type === "13";
        if (isRemoved && item?.announceId) {
          removedAnnounceIds.add(item.announceId);
        }
        return !isRemoved;
      });
    }

    delete rv.mCardItemVO;

    // 过滤顶部儿童免票文字提示（code 7）及影城卡/观影小食标签
    if (rv.cinemaVo && typeof rv.cinemaVo === "object") {
      delete rv.cinemaVo.notice;
      delete rv.cinemaVo.cinemaNotice;
      delete rv.cinemaVo.tips;
      delete rv.cinemaVo.topNotice;

      if (Array.isArray(rv.cinemaVo.supportList)) {
        rv.cinemaVo.supportList = rv.cinemaVo.supportList.filter((item) => {
          const code = String(item?.code ?? "");
          return code !== "21" && code !== "3" && code !== "7";
        });
      }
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

    // 去除影片缩略图上的“快闪减3”角标及其他营销角标
    if (Array.isArray(rv.showVos)) {
      for (const show of rv.showVos) {
        if (show && typeof show === "object") {
          delete show.flashTagIcon;
          delete show.discount;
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

  // 7. 影院小食模块清空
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

  // 8. 我的页资料净化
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

  // 9. 我的页服务菜单精简（仅保留在线客服）
  const handleMineService = (data) => {
    if (!Array.isArray(data?.returnValue)) return false;

    data.returnValue = data.returnValue.filter((item) =>
      String(item?.desc ?? "").includes("客服")
    );

    return true;
  };

  // 10. 弹窗、悬浮红包、领券条与广告位统一清空
  const handlePopupOrFloat = (data) => {
    if (!data || typeof data !== "object") return false;

    let changed = false;

    if ("returnValue" in data) {
      if (Array.isArray(data.returnValue)) {
        data.returnValue = [];
      } else {
        delete data.returnValue;
      }
      changed = true;
    }

    for (const key of ["layers", "nodes", "popups", "popupList", "list", "result", "items"]) {
      if (Array.isArray(data[key])) {
        data[key] = [];
        changed = true;
      }
    }

    if (data.data && typeof data.data === "object") {
      data.data = Array.isArray(data.data) ? [] : {};
      changed = true;
    }

    if (!changed) {
      for (const key of Object.keys(data)) {
        if (key !== "returnCode" && key !== "timestamp" && key !== "serverTime") {
          delete data[key];
          changed = true;
        }
      }
    }

    return changed;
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
    } else if (api === "mtop.film.mtopcinemaapi.getcinemalistinpage") {
      modified = handleCinemaListInPage(obj?.data?.returnValue);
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
    } else if (
      api === "mtop.film.life.popup.get" ||
      api === "mtop.film.mtophomefloatapi.getcouponnotify" ||
      api === "mtop.film.mtopinteractionapi.querytinyredpacket" ||
      api === "mtop.film.mtopinteractionapi.querytinyredpacketnologin" ||
      api === "mtop.film.mtopcyclediscountapi.getcouponnotify" ||
      api === "mtop.film.mtopitemadvertiseapi.queryadvertise"
    ) {
      modified = handlePopupOrFloat(obj?.data);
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