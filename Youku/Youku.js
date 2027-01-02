// 更新日期：2027-01-01 12:47:00
(() => {
  const OM = "Youku.Clean.OrangeMeta.v2";
  const APP_KEY = "23569910";
  const MARK_KEYS = ["mark", "vipMark", "topLeftMark", "topRightMark", "bottomLeftMark", "bottomRightMark", "cornerMark", "iconCorner"];
  const CAL_KEYS = ["calendarAction", "calendarText", "calendarRatioImg", "calendarRatioBlackImg"];
  const KEYS = "tabShortDrama tabVip tabFindMovie homeDramaPromo homeStudyIcon homeFloatBall homePromo homeFeed chTv chMovie chComic chVariety chChild chDoc chJuhaokan chSports chCulture chAi chLive chEnt chGame chNews chZhenxiang chKnowledge chLexue chHealth chAuto chOther sbCoin sbBuy sbGame sPreset sHomeAIIcon sHomeAIBubble sResultAI sDiscover sRankList sFilterMovie sShortVideoTab sRelSearch sRelWorks sRelShortVideo sMoreWorks mineHot minePromo mineVipBenefit mineActivity mineWelfare mineExclusiveRec mineGuessLike vipCoin playFreeFlow playVipBanner playHighlightsTab playDirectCard playBookmark playRoleWall playCloudMerch playMatchGame playClub playStarCard playOtherTabs playBehindScenes playExtraClips playRank playRec cmtNotice cmtTopic".split(" ");
  const DEF = Object.fromEntries(KEYS.map((k) => [k, k !== "chMovie" && k !== "chComic"]));

  const CH_MAP = [
    ["chTv", "TV", "剧集"], ["chMovie", "MOVIE", "电影"], ["chComic", "COMIC", "动漫"],
    ["chVariety", "VARIETY", "综艺"], ["chChild", "CHILD", "少儿"], ["chDoc", "DOCUMENTARY", "纪录片"],
    ["chJuhaokan", "JUHAOKAN", "剧好看"], ["chSports", "SPORTS", "体育"], ["chCulture", "CULTURE", "人文"],
    ["chAi", "AI", "AI专区"], ["chLive", "LIVE", "直播"], ["chEnt", "ENT", "娱乐"],
    ["chGame", "GAME", "游戏"], ["chNews", "NEWS", "资讯"], ["chZhenxiang", "ZHENXIANG", "帧享"],
    ["chKnowledge", "KNOWLEDGE", "新知"], ["chLexue", "LEXUE", "乐学"], ["chHealth", "HEALTH", "健康"],
    ["chAuto", "AUTO", "汽车"]
  ];

  const NS_MAP = {
    orange: "nsykorange.json", accs: "nsykaccs.json", mtop_ios: "nsykmtopios.json",
    youku_network_config: "nsyknet.json", YKAdUcConfig: "nsykucad.json", soku_ios_orange: "nsyksoku.json",
    youku_ad_config: "nsykadcfg.json", paster_ad_config: "nsykpaster.json", "NovelAdSDK-iOS": "nsyknovelios.json",
    NovelAdSDK: "nsyknovel.json", NovelAdSDK_Quality_iOS: "nsykqualad.json", op_muti_screen_right: "nsykmuti.json"
  };
  const FILE_MAP = Object.fromEntries(Object.entries(NS_MAP).map(([k, v]) => [v, k]));

  const ORANGE_CFG = {
    orange: { domain: '["acs.youku.com"]', enableArrivalRateMonitor: "YES", enableChangeVersion: "1", httpEnableMD5Verify: "0", indexDiff: "2", indexEnvCheck: "true", isNeedReport: "0", zhangliang: "0" },
    accs: { disable_http3_AB_switch: "true", network_amdc_security_switch: "false", network_fix_session_status_no_update: "true", network_h3_black_list: "youku-acs.m.taobao.com,acs.youku.com,acs.youkuplay.com,acs.m.taobao.com,un-acs.youku.com", network_http_session_connect_multi_switch: "true", network_https_proxy_switch: "true", network_idle_callback_opti: "true", network_ipv6_black_list_switch: "false", network_localdns_switch: "true", network_mp_biz_white_list: "acs.youku.com,acs.m.taobao.com", network_multi_tnet_switch: "false", network_off: "true", network_switch_flow_opti: "true", network_urlsession_domains: "youku-acs.m.taobao.com,acs.youkuplay.com,heic.acs.youku.com,msgacs.youku.com,acs.youku.com,acs.m.taobao.com,liangcang-material.alicdn.com,ups.youku.com,un-acs.youku.com,dorangesource.alicdn.com,ykimg.alicdn.com,vthumb.ykimg.com,m.ykimg.com" },
    mtop_ios: { directSendByNW: "0" },
    youku_network_config: { BlackHosts: "youku-acs.m.taobao.com,acs.youku.com,acs.youkuplay.com,acs.m.taobao.com,un-acs.youku.com", ExtendWhiteHostsEnable: "0", WhiteHosts: "", extendBlackHostsEnable: "1" },
    YKAdUcConfig: { disableLowTierDeviceDrawerAd: "1", disableLowTierDeviceWebPreload: "1", enableCoverPreload: "0", enableUrlUseWKWebView: "1", enableWebPreload: "0", needRequestUcAd: "0", ucAdAppCallWhiteList: "youku://", ucAdFeedbackReportEnabled: "0", ucAdPlayReportEnabled: "0", ucAdTabPreloadReportEnabled: "0" },
    soku_ios_orange: { classicGaia: "hd-classic-special-search-newarch", defaultPageBottomAdSwitch: "0", gaiaAdapter_Swift_Switch: "1", historyLines: "1", historyLines_lite: "3", historyNewLines: "3", launchNewArch: "true", multi_search_show: "1", native2gaia_switch: "1", newVoice: "100,0,99", open_CacheNotification: "1", open_PlaySHisory: "1", open_PursueTeleplay: "1", open_search_smart_pay: "0", publicityGaia: "publicity-search-newarch", sceneOfWeex2Gaia: "search-kol-account-display,search-kol-account-display-new", searchNewArchDefaultPageDefinition: "1000,0,999", searchNewArchDefinition: "1000,0,999", searchViewAB: "100,0,79", search_Performance_Monitor_Switch: "1", search_UPassWord_Switch: "0", search_breakup_container: "1", search_dataCapture_Switch: "1", search_dataCapture_Switch2: "1", search_dataCapture_autoCompletion_Switch: "1", search_defaultStopAnimation_Switch: "1", search_default_ad: "0", search_default_atmosphere: "0", search_default_cache: "0", search_default_effective_time: "259200", search_feed_columAverage_switch: "0", search_instantRecommend_switch: "1", search_monitor_report_control_count: "0", search_multithread_new_plugins: "1", search_need_hide_voice: "1", search_new_result_loadPlugin_optimize: "1", search_noResult_bigWordsCard_Switch: "1", search_pagesmanager_active_switch: "1", search_playvv_switch: "1", search_result_cache: "1", search_result_cache2: "1", search_result_channel_page_optimization_switch: "1", search_result_double_column: "1", search_result_preload: "1", search_reulst_expiry_date: "172800", search_series_use_flutter: "1", search_voice_aliyun_sdk: "1", soku_default_onearch2: "1", soku_result_onearch2: "1", soku_simple_default_onearch2: "1", soku_simple_result_onearch2: "1", standardgaia_switch: "1", statisticsPageLoadTime: "100,0,10", use_new_feedback_url: "1", use_search_alarm: "1", use_search_card_blacklist: "0", use_search_detailed_infomation_monitor: "1", use_search_monitor: "0", use_search_monitor_report_control: "0", use_statistics_important_info: "1", voice_parsing_time_interval: "1", voice_waver_density: "10", voice_waver_line_count: "5", weex2Gaia: "100,0,99" },
    youku_ad_config: { enableCacheCsjToken: "0", enableHomeReplaceAdJson: "0", enableRquestCsjAd: "0", forbidHomeSwichControl: "0", initCsjTiming: "2" },
    paster_ad_config: { cache_pre_ad_csj: "0", enable_csj_shake: "0", mid_ad_csj: "0", post_ad_csj: "0" },
    "NovelAdSDK-iOS": { NovelAdSDKEnable: "0", WhitelistEnable: "0", enableBUnionSDK: "0" },
    NovelAdSDK: { NovelAdSDKEnable: "0", enableBUnionSDK: "0" },
    NovelAdSDK_Quality_iOS: { Novel_Ad_Banner_Quality: "", quality_banner_ad_clickurl: "" },
    op_muti_screen_right: { enableImageSearchGoodsAlert: "0", highDevicePlayQuality: "hd2" }
  };

  const del = (o, keys) => {
    if (!o || typeof o !== "object") return false;
    let c = false;
    for (const k of keys) if (k in o) { delete o[k]; c = true; }
    return c;
  };

  const reply = (body, type = "application/json; charset=utf-8") =>
    $done({ response: { status: 200, headers: { "Content-Type": type, "Cache-Control": "no-store" }, body } });

  const loadCfg = () => {
    const cfg = { ...DEF };
    if (typeof $argument === "undefined" || $argument === null) return cfg;
    let obj = typeof $argument === "object" ? $argument : null;
    if (typeof $argument === "string") {
      const s = $argument.trim();
      if (s.startsWith("{")) { try { obj = JSON.parse(s); } catch {} }
      else obj = Object.fromEntries(s.split("&").map((p) => p.split("=")).filter((a) => a.length > 1).map(([k, v]) => [decodeURIComponent(k), decodeURIComponent(v)]));
    }
    if (obj) for (const k of KEYS) if (k in obj) {
      const v = obj[k], s = String(v).trim().toLowerCase();
      if (typeof v === "boolean") cfg[k] = v;
      else if (typeof v === "number") cfg[k] = v !== 0;
      else if (s && !s.startsWith("{{{")) cfg[k] = /^(true|1|on|yes)$/.test(s) ? true : /^(false|0|off|no)$/.test(s) ? false : DEF[k];
    }
    return cfg;
  };

  const isYoukuReq = () => {
    const h = $request?.headers || {};
    const get = (n) => { const k = Object.keys(h).find((x) => x.toLowerCase() === n); return k ? String(h[k] || "") : ""; };
    const ak = get("x-appkey");
    if (ak) return ak === APP_KEY;
    const ua = get("user-agent");
    return ua ? /Youku|KuFlix/i.test(ua) : true;
  };

  const md5 = (str) => {
    const b = [];
    for (let i = 0; i < str.length; i++) {
      let c = str.charCodeAt(i);
      if (c < 128) b.push(c);
      else if (c < 2048) b.push((c >> 6) | 192, (c & 63) | 128);
      else if ((c & 64512) === 55296 && i + 1 < str.length && (str.charCodeAt(i + 1) & 64512) === 56320) {
        c = 65536 + ((c & 1023) << 10) + (str.charCodeAt(++i) & 1023);
        b.push((c >> 18) | 240, ((c >> 12) & 63) | 128, ((c >> 6) & 63) | 128, (c & 63) | 128);
      } else b.push((c >> 12) | 224, ((c >> 6) & 63) | 128, (c & 63) | 128);
    }
    const bl = b.length * 8, hi = Math.floor(bl / 4294967296);
    b.push(128);
    while (b.length % 64 !== 56) b.push(0);
    for (let i = 0; i < 4; i++) b.push((bl >>> (i * 8)) & 255);
    for (let i = 0; i < 4; i++) b.push((hi >>> (i * 8)) & 255);
    const s = [7, 12, 17, 22, 5, 9, 14, 20, 4, 11, 16, 23, 6, 10, 15, 21];
    const k = Array.from({ length: 64 }, (_, i) => Math.floor(Math.abs(Math.sin(i + 1)) * 4294967296) >>> 0);
    let a0 = 1732584193, b0 = 4023233417, c0 = 2562383102, d0 = 271733878;
    const m = new Uint32Array(16);
    for (let i = 0; i < b.length; i += 64) {
      for (let j = 0; j < 16; j++) m[j] = (b[i + j * 4] | (b[i + j * 4 + 1] << 8) | (b[i + j * 4 + 2] << 16) | (b[i + j * 4 + 3] << 24)) >>> 0;
      let A = a0, B = b0, C = c0, D = d0;
      for (let j = 0; j < 64; j++) {
        const [F, g] = j < 16 ? [(B & C) | (~B & D), j] : j < 32 ? [(D & B) | (~D & C), (5 * j + 1) % 16] : j < 48 ? [B ^ C ^ D, (3 * j + 5) % 16] : [C ^ (B | ~D), (7 * j) % 16];
        const t = (A + F + k[j] + m[g]) >>> 0, sh = s[(j >> 4) * 4 + (j % 4)];
        A = D; D = C; C = B; B = (B + ((t << sh) | (t >>> (32 - sh)))) >>> 0;
      }
      a0 = (a0 + A) >>> 0; b0 = (b0 + B) >>> 0; c0 = (c0 + C) >>> 0; d0 = (d0 + D) >>> 0;
    }
    return [a0, b0, c0, d0].map((v) => [0, 8, 16, 24].map((p) => ((v >>> p) & 255).toString(16).padStart(2, "0")).join("")).join("");
  };

  const buildOrange = (name, resourceId, ver, loadLevel) => ORANGE_CFG[name]
    ? JSON.stringify({ appKey: APP_KEY, appVersion: "*", content: ORANGE_CFG[name], createTime: "1711418746773", id: md5(name), loadLevel: loadLevel || "HIGH_INIT", name, resourceId, type: "STANDARD", version: String(ver || "2120240508100834020") })
    : null;

  const handleOrangeIndex = (obj) => {
    if (String(obj.appKey || "") !== APP_KEY || !Array.isArray(obj.mergedNamespaces)) return null;
    const meta = {};
    let chg = false;
    for (const ns of obj.mergedNamespaces) {
      const resId = ns && NS_MAP[ns.name];
      if (!resId) continue;
      if (["accs", "mtop_ios", "orange", "youku_network_config", "YKAdUcConfig", "soku_ios_orange"].includes(ns.name)) {
        ns.loadLevel = "HIGH_INIT"; ns.highLazy = 0;
      }
      const lvl = ns.loadLevel || "HIGH_INIT", ver = String(ns.version || "2120261220120000000");
      const raw = buildOrange(ns.name, resId, ver, lvl);
      if (!raw) continue;
      const hash = md5(raw);
      ns.resourceId = resId; ns.md5 = hash; meta[resId] = [ns.name, ver, lvl];
      if (Array.isArray(ns.candidates)) for (const c of ns.candidates) if (c && typeof c === "object") { c.resourceId = resId; c.version = ver; c.md5 = hash; }
      chg = true;
    }
    if (!chg) return null;
    $persistentStore.write(JSON.stringify(meta), OM);
    return JSON.stringify(obj);
  };

  const handleReq = (url) => {
    const om = url.match(/^https?:\/\/dorangesource\.alicdn\.com\/(nsyk[a-z]+\.json)(?:\?|$)/i);
    if (om) {
      const file = om[1].toLowerCase();
      let meta = null;
      try { meta = JSON.parse($persistentStore.read(OM) || "null"); } catch {}
      const [name, ver, lvl] = Array.isArray(meta?.[file]) ? meta[file] : [FILE_MAP[file] || "", "2120261220120000000", "HIGH_INIT"];
      const raw = name && buildOrange(name, file, ver, lvl);
      if (raw) { reply(raw); return true; }
      return false;
    }
    if (/^https?:\/\/yk-ssp\.ad\.youku\.com\//.test(url)) {
      if (/\/uts\/v1\//.test(url)) return reply('{"attr":0,"seats":[],"reqid":"0"}'), true;
      if (/\/dot\/video(\?|$)/.test(url)) return reply('{"VID":0,"ITEM":[]}'), true;
      if (/\/yk\/exp\.json(\?|$)/.test(url)) return reply("ok", "text/plain; charset=utf-8"), true;
      if (/\/(unite|ui|rule|adcache|mhtmlv2)(\?|$)/.test(url)) return reply('{"VAL":[],"VER":"3.0","REQID":"0"}'), true;
    }
    const m = url.match(/\/gw\/(mtop\.youku\.(?:xspace\.poplayer\.position\.query|xspace\.system\.layer\.query|xspace\.intelligence\.gettotalconfig\.withdebug|vip\.vserve\.dialog\.query|xmop\.strategyfacadeservice\.getcontent|vip\.onepay\.smart\.(?:event\.get|rule\.check)|community\.vppageservice\.findcommentcount|monet\.game\.querysinglegame|danmu\.hot\.word\.get|dsp\.asa\.payload))\//i);
    if (!m) return false;
    const api = m[1].toLowerCase();
    const map = [
      ["xmop.strategyfacadeservice.getcontent", { activityContents: [], contents: [] }],
      ["vip.onepay.smart.event.get", { result: "{}" }],
      ["vip.onepay.smart.rule.check", { configs: {} }],
      ["community.vppageservice.findcommentcount", { data: { commentCount: 0, commentCountText: "" }, header: { version: 1 } }],
      ["danmu.hot.word.get", { code: 1, cost: 0, data: { hotWords: [] }, httpStatusCode: 200, message: "success" }],
      ["xspace.intelligence.gettotalconfig", {}],
      ["monet.game.querysinglegame", {}],
      ["dsp.asa.payload", {}]
    ];
    const hit = map.find(([k]) => api.includes(k));
    const data = hit ? hit[1] : { modelData: {}, popLayerList: [], positionList: [], layers: [], dialogs: [], result: [], data: [] };
    reply(JSON.stringify({ api, v: "1.0", ret: ["SUCCESS::调用成功"], data }));
    return true;
  };

  const isAdNode = (n) => {
    if (!n || typeof n !== "object") return false;
    if (/广告|AD_COMPONENT|ADVIP|AD_ASCYN|uc_ad_deliver|EFFECT_AD/i.test(String(n.typeName || ""))) return true;
    const d = n.data;
    return !!(d && typeof d === "object" && (
      d.adParam || d.adAction || d.ADSOURCE || d.appleAdData || d.ucAd || d.ucAdParams ||
      d.isAd === true || d.isAd === 1 || /^(1|true)$/.test(String(d.isAd || "")) ||
      d.DSPNAME === "广告" || String(d.action?.report?.trackInfo?.object_title || "").includes("广告")
    ));
  };

  const stripAdFields = (d) => {
    if (!d || typeof d !== "object") return false;
    let c = del(d, ["appleAdData"]);
    for (const k of ["ykAdConfigs", "ykAdvertConfigs"]) {
      if (d[k]?.configs?.length) { d[k].configs = []; c = true; }
    }
    return c;
  };

  const cleanHomeData = (d, cfg) => {
    if (!d || typeof d !== "object") return false;
    let c = stripAdFields(d) | del(d, ["longTouchPreview"]);
    if (d.extend && typeof d.extend === "object") {
      if (d.extend.scrollAutoPlay !== "0") { d.extend.scrollAutoPlay = "0"; c = 1; }
      if (d.extend.mobileScrollAutoPlay !== "0") { d.extend.mobileScrollAutoPlay = "0"; c = 1; }
    }
    if (Array.isArray(d.indexPositionResult) && d.indexPositionResult.length) {
      const next = d.indexPositionResult.filter((it) => {
        if (!it || typeof it !== "object") return true;
        const s = JSON.stringify(it);
        return !((cfg.homeStudyIcon && s.includes("from=search_icon")) || (cfg.homeFloatBall && s.includes("from=home_ball")) || /ADSOURCE|appleAdData|uc_ad_deliver/.test(s));
      });
      if (next.length !== d.indexPositionResult.length) { d.indexPositionResult = next; c = 1; }
    }
    return !!c;
  };

  const isBannerSubject = (n) => {
    if (!n || typeof n !== "object") return false;
    if (n.type === 14412) return true;
    const d = n.data;
    if (!d || typeof d !== "object") return false;
    return /学习时刻|新年贺词|三个引擎/.test(String(d.title || "")) ||
      d.action?.type === "JUMP_TO_URL" ||
      d.action?.extra?.category === "资讯" ||
      String(d.action?.report?.trackInfo?.ucd_item_type || "").toUpperCase() === "SUBJECT";
  };

  const cleanFeedMod = (mod, isLunbo) => {
    if (!mod || typeof mod !== "object") return false;
    let c = stripAdFields(mod.data) | del(mod.data, ["change"]);
    if (Array.isArray(mod.nodes)) {
      const ml = mod.nodes.length;
      let items = mod.nodes.filter((it) => !isAdNode(it));
      if (isLunbo && items.length > 1) {
        const f = items.filter((it) => !isBannerSubject(it));
        if (f.length) items = f;
      } else if (!isLunbo) {
        for (const it of items) {
          if (it?.data?.enableLongTouchPreview) { it.data.enableLongTouchPreview = 0; c = 1; }
          if (del(it?.data, MARK_KEYS)) c = 1;
        }
      }
      if (items.length !== ml) { mod.nodes = items; c = 1; }
    }
    return !!c;
  };

  const filterChannels = (root, cfg) => {
    if (!Array.isArray(root?.nodes) || root.nodes.length < 2) return false;
    const sel = root.nodes.find((n) => n?.data && (n.data.isSelection === true || n.data.channelKey === "SELECTION" || n.id === 11440));
    if (!sel || sel.data?.checked === false) return false;
    const more = root.nodes.find((n) => n?.data && (n.data.type === "MORE" || n.data.channelKey === "MORE" || n.id === 11548));
    const next = [sel];
    for (const n of root.nodes) {
      if (!n || n === sel || n === more) continue;
      const d = n.data || {}, ck = String(d.channelKey || "").toUpperCase(), tp = String(d.type || "").toUpperCase(), tt = String(d.title || "");
      let hide = tp === "H5" || ck.includes("GREATWORK");
      if (!hide) {
        const hit = CH_MAP.find(([, c, t]) => ck === c || (tt && tt === t));
        hide = hit ? !!cfg[hit[0]] : !!cfg.chOther;
      }
      if (!hide) { del(n.style, ["isForced"]); next.push(n); }
    }
    if (more) next.push(more);
    if (next.length === root.nodes.length && next.every((n, i) => n === root.nodes[i])) return false;
    next.forEach((n, i) => {
      const rp = n?.data?.action?.report;
      if (rp && typeof rp === "object") {
        rp.index = i + 1;
        if (typeof rp.spmC === "string" && /^channel\d+$/.test(rp.spmC)) rp.spmC = `channel${i + 1}`;
      }
    });
    root.nodes = next;
    return true;
  };

  const cleanChannelSections = (ch, cfg) => {
    if (!Array.isArray(ch?.nodes)) return false;
    let c = false;
    const len = ch.nodes.length;
    ch.nodes = ch.nodes.filter((sec) => {
      if (!sec || typeof sec !== "object") return true;
      if (sec.level === 0 && Array.isArray(sec.nodes)) { if (cleanChannelSections(sec, cfg)) c = true; return true; }
      const grp = String(sec.config?.group || "");
      if (isAdNode(sec) || sec.id === 52840 || sec.type === 15029 || grp === "ATTIC") return false;
      if (cfg.homePromo && (sec.id === 53015 || sec.type === 15048 || grp === "HOMEVIPCARD")) return false;
      if (cfg.homeDramaPromo && (sec.id === 50422 || /SYTK|VIPTK/.test(grp) || sec.nodes?.some((x) => x && (x.id === 302055 || x.type === 14422)))) return false;
      if (cleanHomeData(sec.data, cfg)) c = true;
      const isLunbo = sec.id === 49075 || grp === "KUFLIX_LUNBO", isFeed = sec.id === 52193 || grp === "KUFLIX_feed";
      if (Array.isArray(sec.nodes)) {
        const sl = sec.nodes.length;
        sec.nodes = sec.nodes.filter((mod) => {
          if (isAdNode(mod) || (cfg.homeFeed && isFeed && mod?.typeName === "KUFLIX_PHONE_FEED_BASE")) return false;
          if (cleanFeedMod(mod, isLunbo)) c = true;
          return true;
        });
        if (cfg.homeFeed && isFeed && sec.more) { sec.more = false; c = true; }
        if (sec.nodes.length !== sl) c = true;
      }
      return true;
    });
    return c || ch.nodes.length !== len;
  };

  const handleHome = (obj, cfg) => {
    if (!obj.data || typeof obj.data !== "object") return false;
    let c = false;
    for (const k of Object.keys(obj.data)) {
      const root = obj.data[k]?.data;
      if (!root || typeof root !== "object") continue;
      if (cleanHomeData(root.data, cfg)) c = true;
      if (!Array.isArray(root.nodes)) continue;
      if (root.level === 1) {
        if (cfg.homeFeed) {
          if (root.nodes.length) { root.nodes = []; c = true; }
          if (root.more) { root.more = false; c = true; }
        } else {
          const rl = root.nodes.length;
          root.nodes = root.nodes.filter((m) => {
            if (isAdNode(m)) return false;
            if (cleanFeedMod(m, false)) c = true;
            return true;
          });
          if (root.nodes.length !== rl) c = true;
        }
        continue;
      }
      if (filterChannels(root, cfg)) c = true;
      for (const ch of root.nodes) {
        if (cleanHomeData(ch?.data, cfg)) c = true;
        if (cleanChannelSections(ch, cfg)) c = true;
      }
    }
    return c;
  };

  const handleUc = (obj, cfg) => {
    if (!obj.data || typeof obj.data !== "object") return false;
    let c = false;
    for (const k of Object.keys(obj.data)) {
      const root = obj.data[k]?.data;
      if (!Array.isArray(root?.nodes)) continue;
      if (stripAdFields(root.data)) c = true;
      for (const ch of root.nodes) {
        if (stripAdFields(ch?.data)) c = true;
        if (!Array.isArray(ch?.nodes)) continue;
        const len = ch.nodes.length;
        ch.nodes = ch.nodes.filter((sec) => {
          if (!sec || typeof sec !== "object") return true;
          const id = sec.id, tp = sec.type, grp = String(sec.config?.group || "");
          const f = sec.nodes?.[0], ft = f?.type, ftn = String(f?.typeName || ""), ftt = String(f?.data?.title || "");
          if ([22570, 53945, 50298].includes(id) || tp === 15054 || grp === "GRBANNER" || grp === "fz" || ft === 18036 || ft === 18137 || ftn === "uc_ad_deliver" || ftn === "UCENTER_AD_ASCYN_CARD" || isAdNode(sec) || isAdNode(f)) return false;
          if ((cfg.sbCoin && (id === 53757 || tp === 18754)) || (cfg.sbBuy && (id === 53758 || tp === 15055)) || (cfg.sbGame && (id === 53762 || tp === 15056))) return false;
          if ((cfg.mineHot && (id === 52596 || ftt === "畅享热播好内容")) || (cfg.minePromo && (id === 50148 || grp === "gghyhc"))) return false;
          if (id === 48201 || tp === 15051 || grp === "15051") {
            if (Array.isArray(sec.nodes)) {
              const nl = sec.nodes.length;
              sec.nodes = sec.nodes.filter((b) => {
                const bt = String(b?.data?.title || "");
                return !((cfg.mineVipBenefit && (b?.id === 298329 || bt === "会员权益")) || (cfg.mineActivity && (b?.id === 298330 || bt === "兴趣活动")) || (cfg.mineWelfare && (b?.id === 298331 || bt === "福利中心")));
              });
              if (sec.nodes.length !== nl) c = true;
              if (!sec.nodes.length) return false;
            } else if (cfg.mineVipBenefit && cfg.mineActivity && cfg.mineWelfare) return false;
          }
          if ((cfg.mineExclusiveRec && (id === 51115 || ftt === "今日给您的专属推荐")) || (cfg.mineGuessLike && (tp === 14400 || tp === 14407))) return false;
          return true;
        });
        if (ch.nodes.length !== len) c = true;
      }
    }
    return c;
  };

  const cleanSearchMarks = (d) => {
    if (!d || typeof d !== "object") return false;
    let c = del(d, [...MARK_KEYS, "flixIconCorner"]) | del(d.posterDTO, ["iconCorner", "labelInfo"]) | del(d.rightButtonDTO, ["iconCorner"]);
    if (Array.isArray(d.buttonArrayDTO)) for (const b of d.buttonArrayDTO) if (del(b, ["iconCorner"])) c = 1;
    return !!c;
  };

  const handleSearch = (obj, cfg) => {
    const t = obj.data;
    if (!t || typeof t !== "object") return false;
    let c = false;
    const d = t.data;
    if (d && typeof d === "object") {
      if (d.globalControlParam && d.globalControlParam.closeAdvertisement !== true) { d.globalControlParam.closeAdvertisement = true; c = true; }
      if (cfg.sPreset && d.preloadKeywords?.length) { d.preloadKeywords = []; c = true; }
      if (cfg.sHomeAIIcon && del(d, ["agentEntrance"])) c = true;
      if (cfg.sHomeAIBubble && (del(d, ["aiHintKeywords"]) | del(d.agentEntrance, ["agentGuideWords", "agentGuideBg", "agentGuideBgLight"]))) c = true;
      if (cfg.sResultAI && del(d, ["agentTabEntranceDTO"])) c = true;
      if (cfg.sShortVideoTab && Array.isArray(d.tabs)) {
        const l = d.tabs.length;
        d.tabs = d.tabs.filter((x) => String(x?.title || x?.objectTitle || "") !== "短视频");
        if (d.tabs.length !== l) c = true;
      }
    }
    if (Array.isArray(t.nodes)) {
      const out = [];
      for (const s of t.nodes) {
        if (!s || typeof s !== "object") { out.push(s); continue; }
        const sub = Array.isArray(s.nodes) ? s.nodes : [];
        const types = new Set(sub.map((p) => (typeof p?.type === "number" ? p.type : -1)));
        const f = sub[0], title = String(f?.data?.areaTitle || f?.data?.title || f?.nodes?.[0]?.data?.areaTitle || f?.nodes?.[0]?.data?.title || s.data?.areaTitle || "");
        if (types.has(1064) || types.has(1042) || types.has(1096) || s.data?.schemeName === "24_view" ||
          (cfg.sDiscover && (types.has(9063) || title === "搜索发现")) ||
          (cfg.sFilterMovie && types.has(9147)) || (cfg.sRankList && types.has(9119)) ||
          (cfg.sRelWorks && (types.has(9006) || title === "相关作品")) ||
          (cfg.sRelShortVideo && (types.has(9144) || types.has(9051) || title === "相关短视频" || title === "短视频")) ||
          (cfg.sMoreWorks && (types.has(9104) || types.has(9145) || title === "更多影视作品"))) { c = true; continue; }
        if (s.data?.extend?.pageActiveAutoPlay === "1") { s.data.extend.pageActiveAutoPlay = "0"; c = true; }
        if (sub.length) {
          const sl = sub.length;
          s.nodes = sub.filter((p) => {
            if (!p || typeof p !== "object") return true;
            if (p.type === 9171 || p.type === 1096 || p.typeName === "CJLDAKA_VIDEO_TEST") return false;
            if (cfg.sRelShortVideo && (p.type === 9144 || p.type === 9051 || ["短视频", "相关短视频"].includes(String(p.data?.areaTitle || p.data?.title || "")) || ["短视频", "相关短视频"].includes(String(p.nodes?.[0]?.data?.areaTitle || p.nodes?.[0]?.data?.title || "")))) return false;
            return true;
          });
          if (s.nodes.length !== sl) c = true;
          if (!s.nodes.length) continue;
        }
        for (const p of s.nodes || sub) {
          if (cleanSearchMarks(p?.data)) c = true;
          if (!Array.isArray(p?.nodes)) continue;
          const pl = p.nodes.length;
          p.nodes = p.nodes.filter((m) => {
            const md = m?.data;
            if ((md && (md.defaultAdItem || md.adAction || md.ADSOURCE || md.adParam || String(md.feedShowAd || "") === "1" || md.DSPNAME === "广告")) || (cfg.sRelSearch && md?.titleName === "相关搜索")) return false;
            if (cleanSearchMarks(md)) c = true;
            return true;
          });
          if (p.nodes.length !== pl) c = true;
        }
        out.push(s);
      }
      if (out.length !== t.nodes.length) { t.nodes = out; c = true; }
    }
    return c;
  };

  const cleanEpisodeBox = (box, cfg) => {
    let c = del(box?.data, CAL_KEYS);
    if (Array.isArray(box?.nodes)) {
      const len = box.nodes.length;
      box.nodes = box.nodes.filter((it) => {
        if (!it || typeof it !== "object") return true;
        if (it.type === 10115 || String(it.data?.action?.report?.spmD || "").includes("insert_recommend")) return false;
        if (cfg.playBehindScenes && ["花絮", "预告片", "剧集看点"].includes(String(it.data?.videoType || ""))) return false;
        if (del(it.data, MARK_KEYS)) c = true;
        return true;
      });
      if (box.nodes.length !== len) c = true;
    }
    return c;
  };

  const handlePlay = (obj, cfg) => {
    if (!obj.data || typeof obj.data !== "object") return false;
    let c = false;
    for (const k of Object.keys(obj.data)) {
      const root = obj.data[k]?.data;
      if (!root || typeof root !== "object") continue;
      if (root.type === 10013) { if (cleanEpisodeBox(root, cfg)) c = true; continue; }
      const g = root.data?.global;
      if (g && typeof g === "object") {
        if (del(g, ["SMALL_WINDOW_BACK_PLAY_AD"])) c = true;
        const tabs = g.PHONE_DETAIL_TOP_TAB?.pageTabs;
        if (Array.isArray(tabs)) {
          const tl = tabs.length;
          g.PHONE_DETAIL_TOP_TAB.pageTabs = tabs.filter((tb) => {
            const cd = String(tb?.code || ""), tt = String(tb?.title || "");
            if (cd === "detail" || cd === "planet") return true;
            if (cd === "list" || tt === "看点") return !cfg.playHighlightsTab;
            if (tt === "直通卡" || cd.startsWith("ztk")) return !cfg.playDirectCard;
            if (tt === "抽书签" || cd.startsWith("csq")) return !cfg.playBookmark;
            if (tt === "角色墙" || cd === "role") return !cfg.playRoleWall;
            if (tt === "云周边" || cd.startsWith("yzb")) return !cfg.playCloudMerch;
            if (tt === "对对碰" || cd.startsWith("ddp")) return !cfg.playMatchGame;
            if (tt === "剧乐部" || cd.startsWith("jlb")) return !cfg.playClub;
            if (tt === "星星卡" || cd.startsWith("xxk")) return !cfg.playStarCard;
            return !cfg.playOtherTabs;
          });
          if (g.PHONE_DETAIL_TOP_TAB.pageTabs.length !== tl) c = true;
        }
      }
      if (!Array.isArray(root.nodes)) continue;
      const rl = root.nodes.length;
      root.nodes = root.nodes.filter((n) => {
        if (!n || typeof n !== "object") return true;
        if (n.data?.nodeKey === "VIPHY_ADVIP" || String(n.style?.tag || "").includes("ADVIP") || (cfg.playRec && (n.id === 51803 || n.type === 100016 || n.data?.title === "为你推荐"))) return false;
        if (stripAdFields(n.data)) c = true;
        return true;
      });
      if (root.nodes.length !== rl) c = true;
      for (const n of root.nodes) {
        if (!Array.isArray(n?.nodes)) continue;
        const nl = n.nodes.length;
        let tabCnt = 0;
        n.nodes = n.nodes.filter((y) => {
          if (!y || typeof y !== "object") return true;
          if (y.type === 10013) { if (cleanEpisodeBox(y, cfg)) c = true; return true; }
          if (y.type === 10029 || y.id === 300136 || y.typeName === "播放页广告组件") return false;
          if (cfg.playVipBanner && (y.type === 10314 || y.id === 299758 || String(y.typeName || "").includes("CRM大黑卡"))) return false;
          if (y.type === 10046) {
            tabCnt++;
            const isExtra = y.id === 304833 || String(y.data?.title || "").includes("多tab2") || tabCnt >= 2;
            if ((!isExtra && cfg.playBehindScenes) || (isExtra && cfg.playExtraClips)) return false;
          }
          if ((cfg.playRank && (y.type === 10347 || y.id === 305081 || String(y.typeName || "").includes("榜单组件"))) || (cfg.playRec && y.type === 10295)) return false;
          if (cfg.vipCoin && y.data?.session?.id === 50600) return false;
          const s = JSON.stringify(y);
          if (/ADVIP_COMPONENT/.test(s) || (cfg.vipCoin && (s.includes("酷金币兑好物") || (s.includes("酷金币") && s.includes("totalAssetNumber"))))) return false;
          if (del(y.data, MARK_KEYS)) c = true;
          if (Array.isArray(y.nodes)) for (const sub of y.nodes) if (del(sub?.data, MARK_KEYS)) c = true;
          return true;
        });
        if (n.nodes.length !== nl) c = true;
      }
    }
    return c;
  };

  const cleanCmtData = (d) => {
    if (!d || typeof d !== "object") return false;
    let c = del(d.publisher, ["vipLevel", "vipLevelName", "vipLevelIcon", "vipLevelIcon2", "vipLevelIcon3", "vipLevelIcon3Dark"]) | del(d.content, ["pasterAttr", "highLightKeyWord"]);
    if (d.publisher?.tags?.length) { d.publisher.tags = []; c = 1; }
    return !!c;
  };

  const handleCmt = (obj, cfg) => {
    if (!obj.data || typeof obj.data !== "object") return false;
    let c = false;
    for (const k of Object.keys(obj.data)) {
      const root = obj.data[k]?.data;
      if (!root || typeof root !== "object") continue;
      if (del(root.data?.global, ["addCircleColorEgg", "colorEgg", "commentColorEgg"])) c = true;
      for (const o of root.nodes || []) {
        for (const s of o?.nodes || []) {
          if (del(s?.data, ["commentCountText"])) c = true;
          if (!Array.isArray(s?.nodes)) continue;
          const l = s.nodes.length;
          s.nodes = s.nodes.filter((it) => !(it && (it.id === -1002 || it.type === 3216 || it.nodes?.[0]?.data?.adParam || (cfg.cmtNotice && (it.id === 303016 || it.type === 3102 || it.typeName === "COMPONENT_YCP_NOTICE")) || (cfg.cmtTopic && (it.id === 303017 || it.type === 3300)))));
          if (s.nodes.length !== l) c = true;
          for (const it of s.nodes) {
            if (cleanCmtData(it?.data)) c = true;
            for (const sub of it?.nodes || []) if (cleanCmtData(sub?.data)) c = true;
          }
        }
      }
    }
    return c;
  };

  const cleanUps = (o) => {
    if (!o || typeof o !== "object") return false;
    let c = del(o, ["ad", "ykad"]) | (!Array.isArray(o.data) && del(o.data, ["ad", "ykad"]));
    if (Array.isArray(o.main)) { for (const m of o.main) if (cleanUps(m)) c = 1; }
    else if (cleanUps(o.main)) c = 1;
    return !!c;
  };

  const handlePlaylog = (obj) => {
    const list = obj.data?.dataList;
    if (!Array.isArray(list)) return false;
    let c = false;
    for (const it of list) {
      if (del(it, ["cornerMark", "cornerMarkColor", "markColor"])) c = true;
      if (typeof it?.ext === "string" && /svipDisplayTitle|crmSceneCode|cornerMarkColorV2|cornerFontColor/.test(it.ext)) {
        try {
          const ext = JSON.parse(it.ext);
          if (del(ext, ["svipDisplayTitle", "crmSceneCode", "cornerMarkColorV2", "cornerFontColor"])) { it.ext = JSON.stringify(ext); c = true; }
        } catch {}
      }
    }
    return c;
  };

  const handleRes = (url, body, cfg) => {
    let obj;
    try { obj = JSON.parse(body); } catch { return null; }
    if (!obj || typeof obj !== "object") return null;
    if (/^https?:\/\/dorangesource\.alicdn\.com\/im[a-z0-9]+\.json(\?|$)/i.test(url)) return handleOrangeIndex(obj);
    if (/^https?:\/\/ups\.youku\.com\/ups\/qget\.json(\?|$)/.test(url)) {
      let c = false;
      if (Array.isArray(obj.data)) { for (const x of obj.data) if (cleanUps(x)) c = true; }
      else c = cleanUps(obj.data);
      return c ? JSON.stringify(obj) : null;
    }
    if (/\/gw\/mtop\.youku\.play\.ups\.appinfo\.get\//.test(url)) return del(obj.data?.data, ["ad", "ykad"]) ? JSON.stringify(obj) : null;
    if (/\/gw\/mtop\.youku\.pisp\.scripts\.get\//.test(url)) {
      const d = obj.data?.data;
      if (!d || typeof d !== "object") return null;
      let c = false;
      if (Array.isArray(d.groupList)) {
        const l = d.groupList.length;
        d.groupList = d.groupList.filter((n) => !(String(n?.groupName || "").includes("广告") || n?.instanceList?.some((x) => x && (x.isAd === "1" || x.isAd === 1 || x.isAd === true || x.type === "alphaVideoTip"))));
        if (d.groupList.length !== l) c = true;
      }
      if (Array.isArray(d.scriptList)) {
        const l = d.scriptList.length;
        d.scriptList = d.scriptList.filter((n) => !/"isAd":(?:\{"content":"(?:true|1)"|"1")|dm_senior_danmu_reserver/.test(JSON.stringify(n)));
        if (d.scriptList.length !== l) c = true;
      }
      return c ? JSON.stringify(obj) : null;
    }
    if (/\/gw\/mtop\.youku\.haidai\.lantern\.appconfig\.get\//.test(url)) {
      const nav = obj.data?.model?.configInfo?.bottomNavigate?.data;
      if (!Array.isArray(nav?.bottomTabList)) return null;
      const next = nav.bottomTabList.filter((r) => {
        const tn = String(r?.typeName || ""), a1 = String(r?.arg1 || ""), sk = String(r?.skinIdentityAssociated || ""), cr = String(r?.clickRouteClassName || "");
        return !((cfg.tabShortDrama && (tn === "短剧" || a1 === "dongtai0704_1" || sk === "MESSAGE" || cr.includes("YKNewDiscoveryViewController"))) || (cfg.tabVip && (tn === "会员" || a1 === "vipswift_1" || sk === "VIP_MEMBER" || cr.includes("VIP_Main_ViewController"))) || (cfg.tabFindMovie && (tn === "淘好片" || a1 === "search_1" || sk === "DONGTAI" || cr.includes("YKFindMovieViewController"))));
      });
      if (next.length >= 2 && next.length !== nav.bottomTabList.length) {
        nav.bottomTabList = next;
        return JSON.stringify(obj);
      }
      return null;
    }
    if (/\/gw\/mtop\.youku\.columbus\.home\.(query|feed|module)\//.test(url)) return handleHome(obj, cfg) ? JSON.stringify(obj) : null;
    if (/\/gw\/mtop\.youku\.columbus\.uc\.query\//.test(url)) return handleUc(obj, cfg) ? JSON.stringify(obj) : null;
    if (/\/gw\/mtop\.youku\.soku\.yksearch\//.test(url)) return handleSearch(obj, cfg) ? JSON.stringify(obj) : null;
    if (/\/gw\/mtop\.youku\.soku\.common\.homeaientrance\.gethit\//.test(url)) {
      if ((cfg.sHomeAIIcon || cfg.sHomeAIBubble) && obj.data && typeof obj.data === "object") { obj.data.hitABTest = false; return JSON.stringify(obj); }
      return null;
    }
    if (/\/gw\/mtop\.youku\.xspace\.play\.position\.preload\.query\//.test(url)) {
      return cfg.playFreeFlow && del(obj.data?.modelData, ["monet-breaking-toast", "monet-breaking", "monet-breaking-page-enable", "playing-tip"]) ? JSON.stringify(obj) : null;
    }
    if (/\/gw\/mtop\.youku\.columbus\.gateway\.new\.execute\//.test(url)) return handlePlay(obj, cfg) ? JSON.stringify(obj) : null;
    if (/\/gw\/mtop\.youku\.columbus\.ycp\.query\//.test(url)) return handleCmt(obj, cfg) ? JSON.stringify(obj) : null;
    if (/\/gw\/mtop\.youku\.pixiu\.downloadmix\.load\//.test(url)) {
      const list = obj.data?.model?.videoItemList;
      return Array.isArray(list) && list.reduce((a, it) => del(it, ["mark"]) || a, false) ? JSON.stringify(obj) : null;
    }
    if (/\/gw\/mtop\.youku\.pixiu\.downloadpanelattr\.get\//.test(url)) {
      const qs = obj.data?.model?.streamInfo?.videoQualities;
      if (!Array.isArray(qs)) return null;
      let c = false;
      for (const q of qs) if (typeof q?.tag === "string" && /VIP/i.test(q.tag)) { delete q.tag; c = true; }
      return c ? JSON.stringify(obj) : null;
    }
    if (/\/gw\/mtop\.youku\.playlog\.open\.get\//.test(url)) return handlePlaylog(obj) ? JSON.stringify(obj) : null;
    if (/\/gw\/mtop\.relationrecommend\.wirelessrecommend\.recommend\//.test(url) && cfg.sPreset && isYoukuReq() && obj.data?.result?.some((o) => o?.extData && ("search_id" in o.extData || "search_word" in o.extData))) {
      obj.data.result = [];
      return JSON.stringify(obj);
    }
    return null;
  };

  try {
    const url = $request?.url || "";
    if (!url) return $done({});
    if (typeof $response === "undefined") { if (!handleReq(url)) $done({}); return; }
    const body = $response.body;
    if (typeof body !== "string" || !body) return $done({});
    const out = handleRes(url, body, loadCfg());
    $done(out !== null ? { body: out } : {});
  } catch (e) {
    console.log("Youku script error: " + e);
    $done({});
  }
})();