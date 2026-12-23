// 更新日期：2026-12-22 21:48:00
(() => {
  const body = $response.body;
  if (!body) {
    $done({});
    return;
  }

  const url = $request?.url || "";

  // 电影详情页 H5 注入脚本：隐藏影评“有帮助”按钮，并拦截点击“想看”后的已想看弹窗（已做 rAF 合并节流）
  if (/^https?:\/\/m\.taopiaopiao\.com\/movies\/detail\.html(?:\?|$)/i.test(url)) {
    const injectScript = `<script>(function(){const HELP_RE=/^有帮助(?:\\s*\\d+)?$/;const MODAL_KW=/上映|提醒|通知|隐私|公开|可见|领券|活动|优惠|知道了|同步|仅自己|隐身|第\\s*\\d+/;const isPage=(el)=>!el||el===document.body||el===document.documentElement||el.id==="root"||!!el.querySelector("#root");const isMain=(t)=>t.includes("剧情简介")||t.includes("演职人员");const checkHelp=(el)=>{if(!el||el.nodeType!==1)return;const t=(el.textContent||"").trim();if(!t||!HELP_RE.test(t))return;let target=el;while(target.parentElement&&target.parentElement!==document.body){const p=target.parentElement;if((p.textContent||"").trim()!==t||p.children.length>2)break;const r=p.getBoundingClientRect();if(r.width>150||r.height>44)break;target=p;}if(target.dataset.tppHidden)return;target.dataset.tppHidden="1";target.style.setProperty("visibility","hidden","important");target.style.setProperty("pointer-events","none","important");};const unlockScroll=()=>{if(document.body&&getComputedStyle(document.body).overflow==="hidden")document.body.style.overflow="";if(document.documentElement&&getComputedStyle(document.documentElement).overflow==="hidden")document.documentElement.style.overflow="";};const hideMaskSibling=(el)=>{[el.previousElementSibling,el.nextElementSibling].forEach((s)=>{if(!s||s.nodeType!==1||isPage(s)||(s.textContent||"").trim())return;const st=getComputedStyle(s);if(st.position!=="fixed"||st.display==="none")return;const r=s.getBoundingClientRect();if(r.width>=(window.innerWidth||375)*0.8&&r.height>=(window.innerHeight||667)*0.5){s.style.setProperty("display","none","important");s.style.setProperty("pointer-events","none","important");}});};const checkWantModal=(el)=>{if(!el||el.nodeType!==1||el.tagName==="SPAN"||el.tagName==="A"||el.tagName==="BUTTON"||isPage(el))return;const t=(el.textContent||"").trim();if(t.length<3||t.length>350||isMain(t))return;if(!t.includes("已想看")&&!t.includes("想看成功")&&!t.includes("隐身想看"))return;const st=getComputedStyle(el);if(st.display==="none"||st.visibility==="hidden")return;if(st.position!=="fixed"&&st.position!=="absolute")return;const r=el.getBoundingClientRect();const vw=window.innerWidth||375,vh=window.innerHeight||667;const isOverlay=st.position==="fixed"&&r.width>=vw*0.8&&r.height>=vh*0.5;const isDialog=r.width>=vw*0.55&&r.height>=150&&MODAL_KW.test(t);if(!isOverlay&&!isDialog)return;let root=el;while(root.parentElement&&!isPage(root.parentElement)&&root.parentElement.id!=="ReactAddRoot"){const p=root.parentElement;const pt=(p.textContent||"").trim();if(pt.length>350||isMain(pt))break;root=p;}root.style.setProperty("display","none","important");root.style.setProperty("visibility","hidden","important");root.style.setProperty("pointer-events","none","important");hideMaskSibling(root);unlockScroll();if(!root.dataset.tppClosed){root.dataset.tppClosed="1";const closeBtn=root.querySelector('[class*="close"],[aria-label*="关闭"]');if(closeBtn){const ct=(closeBtn.textContent||"").trim();if(!ct||ct==="×"||ct==="✕"||ct==="关闭"){setTimeout(()=>{try{closeBtn.click();}catch(_){}unlockScroll();},30);}}else{setTimeout(unlockScroll,50);}setTimeout(()=>{try{delete root.dataset.tppClosed;}catch(_){}},300);}};const scan=(root)=>{if(!root||root.nodeType!==1)return;checkHelp(root);checkWantModal(root);root.querySelectorAll("button,a,div,span").forEach((n)=>{checkHelp(n);checkWantModal(n);});};const pendingScan=new Set();const pendingAttr=new Set();let rafId=0;const flush=()=>{rafId=0;if(pendingAttr.size){const attrs=Array.from(pendingAttr);pendingAttr.clear();for(const n of attrs)if(n.isConnected)checkWantModal(n);}if(pendingScan.size){const nodes=Array.from(pendingScan);pendingScan.clear();if(nodes.includes(document.body)){scan(document.body);}else{for(const n of nodes)if(n.isConnected)scan(n);}}};const schedule=()=>{if(rafId)return;rafId=typeof requestAnimationFrame==="function"?requestAnimationFrame(flush):setTimeout(flush,16);};const mo=new MutationObserver((mutations)=>{let hit=false;for(const m of mutations){if(m.type==="attributes"){if(m.target&&m.target.nodeType===1){pendingAttr.add(m.target);hit=true;}continue;}for(const n of m.addedNodes){if(n.nodeType===1){pendingScan.add(n);hit=true;}}}if(hit)schedule();});const start=()=>{if(document.body){scan(document.body);mo.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["style","class"]});}else{setTimeout(start,50);}};if(document.readyState==="loading"){document.addEventListener("DOMContentLoaded",start,{once:true});}else{start();}})();</script>`;
    if (/<\/body>/i.test(body)) {
      $done({ body: body.replace(/<\/body>/i, () => `${injectScript}</body>`) });
      return;
    }
    $done({});
    return;
  }

  // 灯塔专业版 H5 注入样式：隐藏底部 App 下载推广悬浮条
  if (/^https?:\/\/piaofang\.taopiaopiao\.com\/app\/.*\.html(?:\?|$)/i.test(url)) {
    const injectStyle = `<style id="tpp-piaofang-clean">.bm-exp-div:has([class*="down-load-tips"]),[class*="down-load-tips"]{display:none!important;visibility:hidden!important;pointer-events:none!important;}</style>`;
    if (/<\/head>/i.test(body)) {
      $done({ body: body.replace(/<\/head>/i, () => `${injectStyle}</head>`) });
      return;
    }
    if (/<\/body>/i.test(body)) {
      $done({ body: body.replace(/<\/body>/i, () => `${injectStyle}</body>`) });
      return;
    }
    $done({});
    return;
  }

  const HOME_KEEP_IDS = new Set([
    "alipay_life_search_component",                   // 顶部搜索栏
    "alipay_life_banner_component",                   // 顶部滚动横幅（仅保留纯电影内容）
    "alipay_life_ball_component",                     // 功能图标区
    "alipay_life_grabticket_notice",                  // 抢票提醒（无预约时不显示）
    "alipay_life_now_film_component_with_buy_button", // 热映影片
    "alipay_life_preview_video",                      // 新热预告
    "alipay_life_soon_film_component",                // 即将上映
    "alipay_life_show_rank_component"                 // 新片想看榜
  ]);

  const MOVIE_BANNER_URL_RE =
    /^https?:\/\/m\.taopiaopiao\.com\/(?:movies\/detail\.html|tickets\/dianying\/pages\/show-preview\/|main\/moviemain\/pages\/show-detail\/)/i;
  const SHOW_ID_PARAM_RE = /[?&]showid=\d+/i;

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

  const CINEMA_TAG_REMOVE_NAMES = new Set([
    "观影小食",
    "可停车",
    "全真皮沙发座椅",
    "艺术影厅"
  ]);

  const CINEMA_FILTER_REMOVE_CODES = new Set([
    "3",  // 观影小食
    "21"  // 影城卡
  ]);

  const POPUP_KNOWN_KEYS = new Set([
    "returnCode",
    "returnValue",
    "timestamp",
    "serverTime",
    "layers",
    "nodes",
    "popups",
    "popupList",
    "list",
    "result",
    "items",
    "data"
  ]);

  const delKeys = (obj, keys) => {
    if (!obj || typeof obj !== "object") return false;
    let changed = false;
    for (const key of keys) {
      if (key in obj) {
        delete obj[key];
        changed = true;
      }
    }
    return changed;
  };

  const isMovieBanner = (banner) => {
    const jumpUrl = String(banner?.jumpUrl ?? "");
    return MOVIE_BANNER_URL_RE.test(jumpUrl) && SHOW_ID_PARAM_RE.test(jumpUrl);
  };

  const cleanShow = (show) => {
    if (!show || typeof show !== "object") return false;
    let changed = false;
    if ("hasLottery" in show && show.hasLottery !== "0") {
      show.hasLottery = "0";
      changed = true;
    }
    if ("showLottery" in show && show.showLottery !== "0") {
      show.showLottery = "0";
      changed = true;
    }
    if (
      delKeys(show, [
        "wantShowLotteryInfo",
        "flashTagIcon",
        "discount",
        "flashCoupon",
        "discountTags",
        "promoInfo",
        "showMark",
        "showMarks"
      ])
    ) {
      changed = true;
    }
    return changed;
  };

  const cleanCinemaFilters = (container) => {
    if (!container || typeof container !== "object") return false;
    let changed = false;

    const filter = container.cinemaFilter;
    if (filter && typeof filter === "object") {
      if (Array.isArray(filter.memberSupportFilters) && filter.memberSupportFilters.length > 0) {
        filter.memberSupportFilters = [];
        changed = true;
      }
      if (Array.isArray(filter.supportFilters)) {
        const before = filter.supportFilters.length;
        filter.supportFilters = filter.supportFilters.filter(
          (item) => !CINEMA_FILTER_REMOVE_CODES.has(String(item?.code ?? ""))
        );
        if (filter.supportFilters.length !== before) changed = true;
      }
      if (Array.isArray(filter.fastFilters)) {
        const before = filter.fastFilters.length;
        filter.fastFilters = filter.fastFilters.filter((item) => {
          const groupId = String(item?.groupId ?? "");
          const code = String(item?.code ?? "");
          if (groupId === "memberSupport") return false;
          if (groupId === "supportList" && CINEMA_FILTER_REMOVE_CODES.has(code)) return false;
          return true;
        });
        if (filter.fastFilters.length !== before) changed = true;
      }
    }

    return changed;
  };

  // 影院列表标签白名单：仅保留退票/改签及核心特效影厅，剔除活动图片标签（如“陪你久久”）、营销标签与非核心设施标签
  const cleanCinemaList = (cinemas) => {
    if (!Array.isArray(cinemas)) return false;
    let changed = false;
    for (const cinema of cinemas) {
      if (Array.isArray(cinema?.supportList)) {
        const before = cinema.supportList.length;
        cinema.supportList = cinema.supportList.filter((tag) => {
          const typeNum = Number(tag?.tagType);
          const name = String(tag?.tagName ?? "");
          if (!Number.isFinite(typeNum) || typeNum >= 0) return false;
          if (tag?.tagUrl) return false;
          if (!name || CINEMA_TAG_REMOVE_NAMES.has(name)) return false;
          return true;
        });
        if (cinema.supportList.length !== before) changed = true;
      }
    }
    return changed;
  };

  // 1. 首页主体净化
  const handleHome = (data) => {
    if (!Array.isArray(data?.layers)) return false;
    let changed = false;

    const beforeLayers = data.layers.length;
    data.layers = data.layers.filter((layer) => {
      if (!Array.isArray(layer?.sections)) return true;

      const beforeSec = layer.sections.length;
      layer.sections = layer.sections.filter((section) => {
        const compId = section?.componentId;
        if (!HOME_KEEP_IDS.has(compId)) return false;

        // 顶部滚动横幅：仅保留影片详情与物料预告，过滤电子纪念票及所有营销/演出/外链广告
        if (compId === "alipay_life_banner_component") {
          if (!Array.isArray(section?.item?.result)) return false;
          const before = section.item.result.length;
          section.item.result = section.item.result.filter(isMovieBanner);
          if (section.item.result.length !== before) changed = true;
          return section.item.result.length > 0;
        }

        return true;
      });
      if (layer.sections.length !== beforeSec) changed = true;

      for (const section of layer.sections) {
        if (
          section?.componentId === "alipay_life_search_component" &&
          Array.isArray(section?.item?.result)
        ) {
          for (const item of section.item.result) {
            if (!item || typeof item !== "object") continue;
            if (item.searchShade) {
              item.searchShade = "";
              changed = true;
            }
            if ("searchShadeUrl" in item) {
              delete item.searchShadeUrl;
              changed = true;
            }
            if (Array.isArray(item.searchShadeDetailList) && item.searchShadeDetailList.length > 0) {
              item.searchShadeDetailList = [];
              changed = true;
            }
          }
        }

        if (Array.isArray(section?.item?.showList)) {
          for (const show of section.item.showList) {
            if (cleanShow(show)) changed = true;
          }
        }

        if (Array.isArray(section?.item?.videoList)) {
          for (const video of section.item.videoList) {
            if (cleanShow(video?.show)) changed = true;
          }
        }
      }

      return layer.sections.length > 0;
    });
    if (data.layers.length !== beforeLayers) changed = true;

    return changed;
  };

  // 2. 首页底部推荐流清空
  const handleHomeFeed = (data) => {
    if (!Array.isArray(data?.layers)) return false;
    let changed = false;

    for (const layer of data.layers) {
      if (!Array.isArray(layer?.sections)) continue;
      for (const section of layer.sections) {
        if (
          section?.componentId === "alipay_life_feed_component" &&
          Array.isArray(section?.item?.feedData) &&
          section.item.feedData.length > 0
        ) {
          section.item.feedData = [];
          changed = true;
        }
      }
    }

    return changed;
  };

  // 3. 影院列表页净化
  const handleCinemaTab = (data) => {
    if (!Array.isArray(data?.layers)) return false;
    let changed = false;

    const beforeLayers = data.layers.length;
    data.layers = data.layers.filter((layer) => {
      if (!Array.isArray(layer?.sections)) return true;

      const beforeSec = layer.sections.length;
      layer.sections = layer.sections.filter((section) =>
        CINEMA_KEEP_IDS.has(section?.componentId)
      );
      if (layer.sections.length !== beforeSec) changed = true;

      for (const section of layer.sections) {
        if (section?.componentId === "alipay_life_cinema_list" && section?.item) {
          if (Array.isArray(section.item.mCardBanners) && section.item.mCardBanners.length > 0) {
            section.item.mCardBanners = [];
            changed = true;
          }
          if (cleanCinemaFilters(section.item)) changed = true;
          if (cleanCinemaList(section.item.cinemas)) changed = true;
        }
      }

      return layer.sections.length > 0;
    });
    if (data.layers.length !== beforeLayers) changed = true;

    return changed;
  };

  // 4. 正在热映 / 即将上映标签页净化（复用 cleanShow 去红色优惠标签、抽奖标记与制式角标）
  const handleShowTab = (data) => {
    if (!Array.isArray(data?.layers)) return false;
    let changed = false;

    for (const layer of data.layers) {
      if (!Array.isArray(layer?.sections)) continue;
      for (const section of layer.sections) {
        if (Array.isArray(section?.item?.result)) {
          for (const show of section.item.result) {
            if (cleanShow(show)) changed = true;
          }
        }
        if (Array.isArray(section?.item?.showList)) {
          for (const show of section.item.showList) {
            if (cleanShow(show)) changed = true;
          }
        }
      }
    }

    return changed;
  };

  // 5. 电影详情页净化
  const cleanDetailNodes = (nodes, state) => {
    if (!Array.isArray(nodes)) return nodes;

    const before = nodes.length;
    const filtered = nodes.filter((node) => {
      const compId = node?.data?.componentId;
      if (compId && SHOW_DETAIL_REMOVE_IDS.has(compId)) {
        state.changed = true;
        return false;
      }

      // 影片头部信息：移除“想看”按钮领券/有礼角标
      if (compId === "tpp_details_show_info" && Array.isArray(node.nodes)) {
        for (const child of node.nodes) {
          if (String(child?.type ?? "") === "5040" && child?.data && typeof child.data === "object") {
            const info = child.data;
            for (const flag of ["hasLottery", "showLottery", "spmHasGift", "spmHasDispatchIcon"]) {
              if (flag in info && info[flag] !== "0") {
                info[flag] = "0";
                state.changed = true;
              }
            }
            if (
              delKeys(info, [
                "wantShowLotteryInfo",
                "favorGuide",
                "wantGift",
                "giftInfo",
                "wantTag",
                "lotteryInfo",
                "flashCoupon",
                "discountTags",
                "promoInfo"
              ])
            ) {
              state.changed = true;
            }
          }
        }
        return true;
      }

      // 导航栏标签：去掉“推荐”按钮
      if (compId === "tpp_details_show_tab" && Array.isArray(node.nodes)) {
        for (const child of node.nodes) {
          if (String(child?.type ?? "") === "5046" && Array.isArray(child?.data?.tabs)) {
            const len = child.data.tabs.length;
            child.data.tabs = child.data.tabs.filter(
              (tab) => String(tab?.barType ?? "") !== "3" && String(tab?.text ?? "") !== "推荐"
            );
            if (child.data.tabs.length !== len) state.changed = true;
          }
        }
        return true;
      }

      // 影评区处理：去大麦VIP筛选、去会员勋章、去有帮助计数
      if (compId === "tpp_details_comment" && Array.isArray(node.nodes)) {
        for (const child of node.nodes) {
          if (String(child?.type ?? "") === "5054" && Array.isArray(child?.data?.tabs)) {
            const len = child.data.tabs.length;
            child.data.tabs = child.data.tabs.filter(
              (tab) => String(tab?.code ?? "").toUpperCase() !== "UNION_VIP"
            );
            if (child.data.tabs.length !== len) state.changed = true;
          }

          if (String(child?.type ?? "") === "5055" && child?.data && typeof child.data === "object") {
            const c = child.data;
            if (
              delKeys(c, [
                "unionMemberLevel",
                "unionMemberScore",
                "memberVersion",
                "userLevel",
                "levelName",
                "helpCount",
                "isHelp",
                "spmHelp"
              ])
            ) {
              state.changed = true;
            }
            if (
              delKeys(c.userVO, [
                "unionMemberLevel",
                "unionMemberScore",
                "memberVersion",
                "userLevel"
              ])
            ) {
              state.changed = true;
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
            child?.data?.mediaResult?.roleTypeTagIcon
          ) {
            child.data.mediaResult.roleTypeTagIcon = "";
            state.changed = true;
          }
        }
        return true;
      }

      // 递归清理容器节点，移除已清空的父层避免留白
      if (Array.isArray(node?.nodes)) {
        node.nodes = cleanDetailNodes(node.nodes, state);
        if (!compId && node.nodes.length === 0) {
          state.changed = true;
          return false;
        }
      }

      return true;
    });

    if (filtered.length !== before) state.changed = true;
    return filtered;
  };

  const handleShowDetail = (data) => {
    if (!data || typeof data !== "object") return false;
    const state = { changed: false };

    // 去除顶部预告片播放器及吸顶栏想看角标
    if (data?.data?.top && typeof data.data.top === "object") {
      const top = data.data.top;
      if (delKeys(top, ["topVideoVO", "videoId", "wantShowLotteryInfo"])) {
        state.changed = true;
      }
      if (Array.isArray(top.videoList) && top.videoList.length > 0) {
        top.videoList = [];
        state.changed = true;
      }
      if (top.guideVO && typeof top.guideVO === "object") {
        if ("hasLottery" in top.guideVO && top.guideVO.hasLottery !== "0") {
          top.guideVO.hasLottery = "0";
          state.changed = true;
        }
        if (delKeys(top.guideVO, ["favorGuide"])) state.changed = true;
      }
    }

    // 净化底部购票栏（去头像、红包动画、红包提示，去“特惠”二字）
    if (data?.data?.bottom && typeof data.data.bottom === "object") {
      const bottom = data.data.bottom;
      if (delKeys(bottom, ["tips", "flashCouponVO", "wantShowLotteryInfo"])) {
        state.changed = true;
      }
      for (const flag of ["fastPackTag", "hasLottery"]) {
        if (flag in bottom && bottom[flag] !== "0") {
          bottom[flag] = "0";
          state.changed = true;
        }
      }
      if (typeof bottom.buttonTitle === "string" && bottom.buttonTitle.includes("特惠")) {
        bottom.buttonTitle = bottom.buttonTitle.replace(/特惠/g, "");
        state.changed = true;
      }
    }

    if (Array.isArray(data.nodes)) {
      data.nodes = cleanDetailNodes(data.nodes, state);
    }

    return state.changed;
  };

  // 6. 选影院页净化（去快闪红包横幅、去影院筛选项营销项及列表标签）
  const handleCinemaListInPage = (rv) => {
    if (!rv || typeof rv !== "object") return false;
    let changed = false;

    if (Array.isArray(rv.activityBanners) && rv.activityBanners.length > 0) {
      rv.activityBanners = [];
      changed = true;
    }
    if (Array.isArray(rv.mCardBanners) && rv.mCardBanners.length > 0) {
      rv.mCardBanners = [];
      changed = true;
    }
    if (cleanCinemaFilters(rv)) changed = true;
    if (cleanCinemaList(rv.cinemas)) changed = true;

    return changed;
  };

  // 7. 影院排期页净化
  const handleCinemaSchedules = (rv) => {
    if (!rv || typeof rv !== "object") return false;
    let changed = false;

    const removedAnnounceIds = new Set();

    // 仅过滤影城卡与券包，保留 type=13 的日期下方优惠领券条
    if (Array.isArray(rv.announceVos)) {
      const before = rv.announceVos.length;
      rv.announceVos = rv.announceVos.filter((item) => {
        const type = String(item?.type ?? "");
        const isRemoved = type === "0" || type === "-8";
        if (isRemoved && item?.announceId) {
          removedAnnounceIds.add(item.announceId);
        }
        return !isRemoved;
      });
      if (rv.announceVos.length !== before) changed = true;
    }

    // 去除影城卡对象及顶部文字提示条（cinemaTips）
    if (delKeys(rv, ["mCardItemVO", "cinemaTips"])) changed = true;

    if (rv.cinemaVo && typeof rv.cinemaVo === "object") {
      if (delKeys(rv.cinemaVo, ["notice", "cinemaNotice", "tips", "topNotice"])) {
        changed = true;
      }
      if (Array.isArray(rv.cinemaVo.supportList)) {
        const before = rv.cinemaVo.supportList.length;
        rv.cinemaVo.supportList = rv.cinemaVo.supportList.filter(
          (item) => !CINEMA_FILTER_REMOVE_CODES.has(String(item?.code ?? ""))
        );
        if (rv.cinemaVo.supportList.length !== before) changed = true;
      }
    }

    if (rv.showScheduleMap && typeof rv.showScheduleMap === "object") {
      for (const dates of Object.values(rv.showScheduleMap)) {
        if (!Array.isArray(dates)) continue;
        for (const dateObj of dates) {
          if (!dateObj || typeof dateObj !== "object") continue;
          if (delKeys(dateObj, ["activityTag"])) changed = true;

          if (Array.isArray(dateObj.announceIds) && removedAnnounceIds.size > 0) {
            const before = dateObj.announceIds.length;
            dateObj.announceIds = dateObj.announceIds.filter(
              (id) => !removedAnnounceIds.has(id)
            );
            if (dateObj.announceIds.length !== before) changed = true;
          }

          if (Array.isArray(dateObj.scheduleVos)) {
            for (const schedule of dateObj.scheduleVos) {
              if (
                delKeys(schedule?.scheduleTag, [
                  "tinyTag",
                  "cardActivityTag",
                  "firstOrderActivityTag",
                  "cardDiscountTag"
                ])
              ) {
                changed = true;
              }
            }
          }
        }
      }
    }

    // 去除影片缩略图上的“快闪减3”角标及其他营销角标
    if (Array.isArray(rv.showVos)) {
      for (const show of rv.showVos) {
        if (
          delKeys(show, [
            "flashTagIcon",
            "discount",
            "activityTag",
            "tinyTag",
            "discountTags",
            "promoInfo",
            "flashCoupon"
          ])
        ) {
          changed = true;
        }
      }
    }

    return changed;
  };

  // 8. 影院小食模块清空
  const handleCinemaSales = (rv) => {
    if (!rv || typeof rv !== "object") return false;
    let changed = false;

    for (const key of ["activityVos", "saleList"]) {
      if (Array.isArray(rv[key]) && rv[key].length > 0) {
        rv[key] = [];
        changed = true;
      }
    }
    for (const key of ["saleCount", "hasMore"]) {
      if (key in rv && rv[key] !== "0") {
        rv[key] = "0";
        changed = true;
      }
    }
    if (delKeys(rv, ["maxCouponDiscount", "saleModule", "subTitle", "url"])) {
      changed = true;
    }

    return changed;
  };

  // 9. 选座页净化（去底部观影提示栏、影城卡优惠标签及切换场次营销标签）
  const handleScheduleSeat = (rv) => {
    if (!rv || typeof rv !== "object") return false;
    let changed = false;

    for (const key of ["tipMessageItemList", "cardDiscountTags"]) {
      if (Array.isArray(rv[key]) && rv[key].length > 0) {
        rv[key] = [];
        changed = true;
      }
    }

    if (Array.isArray(rv.fastSchedules)) {
      for (const item of rv.fastSchedules) {
        if (
          delKeys(item?.scheduleTagVO, [
            "tinyTag",
            "cardActivityTag",
            "firstOrderActivityTag",
            "cardDiscountTag"
          ])
        ) {
          changed = true;
        }
      }
    }

    return changed;
  };

  // 10. 我的页资料净化
  const handleUserProfile = (rv) => {
    if (!rv || typeof rv !== "object") return false;
    let changed = false;

    for (const key of ["showChargeCard", "hasAlipayCoupon"]) {
      if (key in rv && rv[key] !== "false") {
        rv[key] = "false";
        changed = true;
      }
    }
    if (
      delKeys(rv, [
        "pfMemberBanner",
        "pfMemberIdentity",
        "descUrl",
        "alertDesc",
        "chargeCardUrl",
        "profitDesc",
        "profitDiscount",
        "profitDiscountNew",
        "promotionDesc",
        "usableVoucherCount",
        "myMcardCount"
      ])
    ) {
      changed = true;
    }

    return changed;
  };

  // 11. 我的页服务菜单精简（仅保留在线客服）
  const handleMineService = (data) => {
    if (!Array.isArray(data?.returnValue)) return false;
    const before = data.returnValue.length;
    data.returnValue = data.returnValue.filter((item) =>
      String(item?.desc ?? "").includes("客服")
    );
    return data.returnValue.length !== before;
  };

  // 12. 弹窗、悬浮红包、领券条与广告位统一按需清空
  const handlePopupOrFloat = (data) => {
    if (!data || typeof data !== "object") return false;
    let changed = false;

    if ("returnValue" in data) {
      if (Array.isArray(data.returnValue)) {
        if (data.returnValue.length > 0) {
          data.returnValue = [];
          changed = true;
        }
      } else {
        delete data.returnValue;
        changed = true;
      }
    }

    for (const key of ["layers", "nodes", "popups", "popupList", "list", "result", "items"]) {
      if (Array.isArray(data[key]) && data[key].length > 0) {
        data[key] = [];
        changed = true;
      }
    }

    if (data.data && typeof data.data === "object") {
      if (Array.isArray(data.data)) {
        if (data.data.length > 0) {
          data.data = [];
          changed = true;
        }
      } else if (Object.keys(data.data).length > 0) {
        data.data = {};
        changed = true;
      }
    }

    for (const key of Object.keys(data)) {
      if (!POPUP_KNOWN_KEYS.has(key)) {
        delete data[key];
        changed = true;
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
      } else if (
        url.includes("alipay_life_now_show_tab") ||
        url.includes("alipay_life_soon_show_tab")
      ) {
        modified = handleShowTab(obj.data);
      } else if (url.includes("tpp_show_detail")) {
        modified = handleShowDetail(obj.data);
      }
    } else if (api === "mtop.film.mtopcinemaapi.getcinemalistinpage") {
      modified = handleCinemaListInPage(obj?.data?.returnValue);
    } else if (api === "mtop.film.mtopscheduleapi.getnewcinemaschedules") {
      modified = handleCinemaSchedules(obj?.data?.returnValue);
    } else if (api === "mtop.film.mtopscheduleapi.getcinemasales") {
      modified = handleCinemaSales(obj?.data?.returnValue);
    } else if (api === "mtop.film.mtopseatapi.getscheduleseat") {
      modified = handleScheduleSeat(obj?.data?.returnValue);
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