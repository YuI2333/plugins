// 更新日期：2026-12-24 21:46:00

(() => {
  if (typeof $request === "undefined" || typeof $response === "undefined") {
    $done({});
    return;
  }

  const DEFAULTS = {
    homeBroadcast: true,
    homeDiscountCard: true,
    homeGoodsFloor: true,
    homeSightsFloor: true,
    homeMustSeeFloor: true,
    homeWaterfall: true,
    homeNavBadge: true,
    homePosterClean: true,
    showFeatured: false,
    showNavBadge: true,
    showExtraFloors: true,
    mineWaterfall: true,
    searchHotWords: true,
    searchRanking: true,
    searchBoardSights: true,
    searchResultVideo: true,
    searchResultNews: true,
    searchExtraTabs: true,
    movieHotTopic: true,
    movieRelatedNews: true,
    movieRelatedMovies: true,
    moviePosterAnim: true,
    moviePublicity: true,
    movieCommentBadge: true,
    movieBonusClean: true,
    movieExtraClean: true,
    videoBuyClean: true,
    cinemaShowdayBadge: true,
    cinemaFilterClean: true,
    cinemaClean: true,
    cinemaShowClean: true,
    seatNoticeClean: true,
  };

  const BLACKLIST_DOMAINS = [
    "api.maoyan.com",
    "ad.maoyan.com",
    "config.maoyan.com",
    "yanchu.maoyan.com",
    "show.maoyan.com",
    "store.maoyan.com",
    "m.maoyan.com",
    "i.maoyan.com",
  ];

  const TUNNEL_BIN_B64 =
    "wH3zs5VL/TlJX0cEpsFjSWq7HmOC+6wzoLsCGVf0vTq3p3fS0znuzgKLb4+d0zeGKOskJKxpA2cwlJDJYHfN/5T3gAjj6BNuAxYfkozCZwFJ6DBl8GS0C7QUU+FBC+2OTGXJTrvaHamp/J1iPMyF5SHch98CIZ+HCHjMVCpJb9BE2ALXw0Fg4Gd1PVgZkCqVkyy0Xp2xq0COp5ZnO01BsuLRs1DXJtHybL6qiknpixhOSmSBd/9ZYBY2mzvDPKLBkp6lnGQclJqbz44ebGNQNvXkxnxGng1opcXZKhxIkk5XvytDNSqs9ZJhuLaxWjm4nzeQUl6/Afs2DfE3mou1H0mzaqU8T0NH9TloBn3DOR2c8W8KPJCRTd0Va89DSQ5KdBZjuahL6u3oxSvADLLJl0ukv7HdAvgY8FY7FlC8pAVYkWpQclum2pJm0erqMaq1fI/RJEhI32FrB2AHT6NGwnJUpWm7n0jwZr+W1PGi99oz7slszUh1xZoRKeNnOlJp+s3vZDqHF5PXR7DzptXylAN5ZCcmZG1gWeyVRBy5kDAa3/9GDS8kX6Pyp3BfDWkm4EKKkDL4r0B22bj5UMs4DW+8X8Om1ccmW9ntQ9Wgzx2lNEFmM5H6eo4EPCbsDwWdmmCPdbzG2ZKc04zaAwfhVeYjlrdEH19ePa52EiMZRxXientbTL9ib4s8DvDZnkh6PMIOnIxpNSVWuIEw1wktjqwnbUVKVKd8CGk1tZTQ8XxosJKPbCHtZ1ehuuomkPaG/GzlbsZFz+LvROWbZPMfT97lkmj6gIlWqGq06z11wuqOY7e7fB5FPyZnXuuY1CuJf4JTY2YwUV2wIRKVD6ZAdvAIQICJivayHzKlPlMEsJA1nJ6wj6ueguL6B5sTv/3JhdAA9X+hvv/k9lD4X49nSO5RPDdzPGAurNkHLXsLElaYEODbhBwkO8c424BX8KTVh4H4eI7A92PQmHexavLrrq+oukQ+nHYGRvUn9AJvRWUNKpP8ATvn/WyB9jTw22GmJ56HPzEuElmJPON76a3gMLO/r50Lvk1LWsxglAwbm9piddVBcxnFxGKeLudqgtnxSqpdHnlquo2FzaPXafypMtJII8H37NQoR888Wl7fVd2b2OgaAIVzwHSqq/tAVsHyvbm6LWQYa5wqRh8GqYfcJHDIcTXnAz23tNEuElDM2tjH0/jfDfkBmjmphn57Qjf5RTiLgt3/BkhATy741iP6Ugc3ccgxAj8eqzc/+3/h/psiZIF7z22TCbHUh7XYC7NInfOGnWQU+fa7t86wk/4TDvz1zK2Hu/bYjlxqACJHJ5jBup2mRzVO21bZFo4HobnWAtyEH5Vfv1u/LZGyICjjsjLjyj8HcwPViakIaSm90FBQvBC4FYuztA5bljlT9CvSsigUmBp9uADQKJDs1Ls0OQ==";

  const isObj = (v) => v !== null && typeof v === "object";

  const decode = (s) => {
    try {
      return decodeURIComponent(s.replace(/\+/g, " "));
    } catch {
      return s;
    }
  };

  const toBool = (val, fallback) => {
    if (typeof val === "boolean") return val;
    if (typeof val === "number") return val !== 0;
    if (typeof val === "string") {
      const s = val.trim().toLowerCase();
      if (!s || s.startsWith("{{{")) return fallback;
      if (s === "true" || s === "1" || s === "on" || s === "yes") return true;
      if (s === "false" || s === "0" || s === "off" || s === "no") return false;
    }
    return fallback;
  };

  const getConfig = () => {
    const cfg = { ...DEFAULTS };
    if (typeof $argument === "undefined" || $argument === null) return cfg;

    let raw = null;
    if (typeof $argument === "string") {
      const str = $argument.trim();
      if (str.startsWith("{")) {
        try {
          raw = JSON.parse(str);
        } catch {}
      }
      if (!raw && str) {
        raw = {};
        for (const pair of str.replace(/^\?/, "").split("&")) {
          if (!pair) continue;
          const idx = pair.indexOf("=");
          const k = decode(idx === -1 ? pair : pair.slice(0, idx));
          const v = decode(idx === -1 ? "" : pair.slice(idx + 1)).replace(/"/g, "");
          if (k) raw[k] = v;
        }
      }
    } else if (isObj($argument)) {
      raw = $argument;
    }

    if (isObj(raw)) {
      for (const key of Object.keys(DEFAULTS)) {
        if (!(key in raw)) continue;
        const val = raw[key];
        if (typeof val === "string" && val.trim().startsWith("{{{")) continue;
        cfg[key] = toBool(val, DEFAULTS[key]);
      }
    }
    return cfg;
  };

  const b64ToBytes = (b64) => {
    const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    const clean = b64.replace(/[^A-Za-z0-9+/=]/g, "");
    const pad = clean.endsWith("==") ? 2 : clean.endsWith("=") ? 1 : 0;
    const out = new Uint8Array((clean.length * 3) / 4 - pad);
    let p = 0;
    for (let i = 0; i < clean.length; i += 4) {
      const n =
        (chars.indexOf(clean[i]) << 18) |
        (chars.indexOf(clean[i + 1]) << 12) |
        ((clean[i + 2] === "=" ? 0 : chars.indexOf(clean[i + 2])) << 6) |
        (clean[i + 3] === "=" ? 0 : chars.indexOf(clean[i + 3]));
      if (p < out.length) out[p++] = (n >> 16) & 255;
      if (p < out.length) out[p++] = (n >> 8) & 255;
      if (p < out.length) out[p++] = n & 255;
    }
    return out;
  };

  // ==================== 协议降级 ====================

  const patchSam = (c) => {
    if (!isObj(c)) return;
    if ("cronet_enable" in c) c.cronet_enable = false;
    if (!Array.isArray(c.blackListDomain)) c.blackListDomain = [];
    for (const d of BLACKLIST_DOMAINS) {
      if (!c.blackListDomain.includes(d)) c.blackListDomain.push(d);
    }
  };

  const patchSharkDns = (c) => {
    if (isObj(c) && Array.isArray(c.l)) c.l = [];
  };

  const patchHornInner = (c) => {
    if (!isObj(c)) return;
    if ("is_shark" in c) c.is_shark = false;
    if ("is_cronet" in c) c.is_cronet = false;
  };

  const handleHorn = (obj, url) => {
    if (!isObj(obj)) return obj;
    if (/\/horn_ios\/mergeRequest/.test(url)) {
      const items = [
        [obj.sam_config_center, patchSam],
        [obj.sharkdns, patchSharkDns],
        [obj.horn_inner_config, patchHornInner],
      ];
      for (const [sec, fn] of items) {
        if (!sec?.data?.customer) continue;
        fn(sec.data.customer);
        if (sec.data.horn) sec.data.horn.version = 99999999;
        sec.etag = 'W/"maoyan_noshark"';
      }
      return obj;
    }
    if (isObj(obj.customer)) {
      if (/[?&]from=sam_config_center(?:&|$)/.test(url)) {
        patchSam(obj.customer);
        if (obj.horn) obj.horn.version = 99999999;
      } else if (/[?&]from=sharkdns(?:&|$)/.test(url)) {
        patchSharkDns(obj.customer);
        if (obj.horn) obj.horn.version = 99999999;
      } else if (/[?&]from=horn_inner_config(?:&|$)/.test(url)) {
        patchHornInner(obj.customer);
        if (obj.horn) obj.horn.version = 99999999;
      }
    }
    return obj;
  };

  // ==================== 通用辅助 ====================

  const isAdFeed = (item) =>
    isObj(item) &&
    !!(
      (typeof item.id === "number" && item.id < 0) ||
      item.ad != null ||
      item.adContent != null ||
      item.adId != null ||
      item.style === 15 ||
      item.style === 17 ||
      item.type === 103 ||
      item.type === 106 ||
      (typeof item.eventTracking === "string" &&
        /^(ad|ad_banner|ad_.*|.*_ad)$/i.test(item.eventTracking)) ||
      (typeof item.eventTrackingEntity?.styleDesc === "string" &&
        /^(ad|ad_banner|ad_.*|.*_ad)$/i.test(item.eventTrackingEntity.styleDesc))
    );

  const cleanShowCards = (node) => {
    if (Array.isArray(node)) {
      for (const item of node) cleanShowCards(item);
      return;
    }
    if (!isObj(node)) return;
    for (const k of [
      "tipForList",
      "performanceTag",
      "discountTag",
      "minDiscount",
      "cornerDisplayName",
      "relievedTagVO",
      "relationGroupPurchaseVO",
      "rollText",
      "scrollText",
      "bubbleText",
      "marketingTag",
      "recommendStatus",
      "cornerTag",
      "activityTag",
    ]) {
      if (k in node) node[k] = null;
    }
    if ("generalAgent" in node) node.generalAgent = 0;
    if (isObj(node.promotionVO) && "promotionTags" in node.promotionVO) {
      node.promotionVO.promotionTags = null;
    }
    if (isObj(node.projectExtendVO)) {
      for (const k of Object.keys(node.projectExtendVO)) {
        if (/^(?:maxDisc|discTicket|activityId)/.test(k)) {
          node.projectExtendVO[k] = typeof node.projectExtendVO[k] === "number" ? 0 : null;
        }
      }
    }
    for (const k of [
      "list",
      "records",
      "recordList",
      "performances",
      "performanceList",
      "performanceVOList",
      "items",
      "data",
    ]) {
      if (Array.isArray(node[k])) cleanShowCards(node[k]);
    }
  };

  // ==================== 首页 / 演出 / 我的 ====================

  const cleanQueryAd = (obj, cfg) => {
    if (!obj?.data) return obj;
    if (Array.isArray(obj.data)) {
      for (const pos of obj.data) {
        if (!isObj(pos)) continue;
        if (String(pos.positionName || "").includes("金刚位")) {
          if (cfg.homeNavBadge && Array.isArray(pos.ads)) {
            for (const ad of pos.ads) {
              if (!isObj(ad)) continue;
              for (const k of [
                "cornerTag",
                "cornerTagNew",
                "cornerContent",
                "badge",
                "tag",
                "subTitle",
                "iconTag",
                "label",
                "tips",
                "titleTag",
                "tagImg",
                "tagText",
                "cornerImg",
              ]) {
                if (k in ad) ad[k] = null;
              }
            }
          }
        } else {
          pos.ads = [];
        }
      }
      return obj;
    }
    if (isObj(obj.data)) {
      for (const k of ["oldTop", "oldBottom", "newBottom"]) {
        if (k in obj.data) obj.data[k] = null;
      }
      if (cfg.homeNavBadge && Array.isArray(obj.data.newTop?.ads)) {
        for (const ad of obj.data.newTop.ads) {
          if (!isObj(ad) || !Array.isArray(ad.materialItems)) continue;
          for (const item of ad.materialItems) {
            if (!isObj(item)) continue;
            if (item.code === "tagTitleA" || item.code === "tagTitleB") {
              item.value = "";
            } else if (item.code === "isGif") {
              item.value = "0";
            }
          }
        }
      }
    }
    return obj;
  };

  const cleanShowAdDetail = (obj, cfg) => {
    if (!isObj(obj?.data)) return obj;
    if (Array.isArray(obj.data.middleBannerAds)) obj.data.middleBannerAds = [];
    if (Array.isArray(obj.data.recommendAds)) obj.data.recommendAds = [];
    if (Array.isArray(obj.data.goldenAds)) {
      obj.data.goldenAds = obj.data.goldenAds.filter((ad) => {
        if (!isObj(ad) || ad.positionId === 1230 || ad.positionId === 2441) return false;
        const name = String(ad.adPlanName || "");
        return !(name.includes("角标") || name.includes("运营金刚位"));
      });
    }
    if (cfg.showNavBadge && Array.isArray(obj.data.recommendPerformances)) {
      cleanShowCards(obj.data.recommendPerformances);
    }
    return obj;
  };

  const cleanShowDetail = (obj) => {
    if (!isObj(obj?.data)) return obj;
    const videoInfo = obj.data.projectParticularsVO?.newVideoInfo;
    if (isObj(videoInfo) && Array.isArray(videoInfo.headVideos)) {
      videoInfo.headVideos = [];
    }
    const cards = obj.data.contentVO?.cityStations?.cardInfos;
    if (Array.isArray(cards)) {
      for (const c of cards) {
        if (isObj(c) && "cardStatus" in c) c.cardStatus = 0;
      }
    }
    const btn = obj.data.baseProjectVO?.buttonContext;
    if (isObj(btn)) {
      if ("subTitle" in btn) btn.subTitle = "";
      if (Array.isArray(btn.avatarUrlList)) btn.avatarUrlList = [];
    }
    return obj;
  };

  const cleanHomeFloors = (obj, cfg) => {
    if (!Array.isArray(obj?.data)) return obj;
    for (const ch of obj.data) {
      if (!isObj(ch)) continue;
      ch.advertisementId = 0;
      if (Array.isArray(ch.floors)) {
        ch.floors = ch.floors.filter((f) => {
          if (!isObj(f)) return false;
          const name = String(f.floorName || "");
          return !(
            f.floorId === 8 ||
            name.includes("广告") ||
            (cfg.homeGoodsFloor && (f.floorId === 13 || name.includes("爆款周边"))) ||
            (cfg.homeSightsFloor && (f.floorId === 9 || name.includes("景点门票"))) ||
            (cfg.homeMustSeeFloor && (f.floorId === 10 || name.includes("必看演出")))
          );
        });
      }
    }
    return obj;
  };

  const cleanSights = (obj, cfg) => {
    if (!isObj(obj?.data) || !Array.isArray(obj.data.sights)) return obj;
    if (cfg.homeSightsFloor) {
      obj.data.sights = [];
      return obj;
    }
    if (cfg.homePosterClean) {
      for (const item of obj.data.sights) {
        if (!isObj(item)) continue;
        for (const k of [
          "tag",
          "tags",
          "tagList",
          "cornerTag",
          "cornerMark",
          "label",
          "labels",
          "promotionTag",
          "discountTag",
          "badge",
          "tagText",
          "cornerText",
          "marketingTag",
        ]) {
          if (k in item) item[k] = Array.isArray(item[k]) ? [] : null;
        }
        if ("hasPromotionTag" in item) item.hasPromotionTag = false;
        if ("discount" in item) item.discount = false;
      }
    }
    return obj;
  };

  const cleanFeedList = (obj, url, cfg) => {
    if (!isObj(obj?.data)) return obj;
    const isOverseas = /\/sns\/common\/feed\/overseas\/list\.json/.test(url);
    const isMine = /[?&]feedChannelId=100000(?:&|$)/.test(url);
    if (isObj(obj.data.config)) obj.data.config.advertisementId = 0;

    if (!isOverseas && ((isMine && cfg.mineWaterfall) || (!isMine && cfg.homeWaterfall))) {
      if (Array.isArray(obj.data.feeds)) obj.data.feeds = [];
      if (isObj(obj.data.paging)) obj.data.paging.hasMore = false;
      return obj;
    }
    if (Array.isArray(obj.data.feeds)) {
      obj.data.feeds = obj.data.feeds.filter((i) => !isAdFeed(i));
    }
    return obj;
  };

  const cleanShowFeatured = (obj, cfg) => {
    if (!isObj(obj)) return obj;
    if (cfg.showFeatured) {
      if (Array.isArray(obj.data)) obj.data = [];
      if (isObj(obj.paging)) {
        obj.paging.hasMore = false;
        if ("totalHits" in obj.paging) obj.paging.totalHits = 0;
      }
      return obj;
    }
    if (cfg.showNavBadge && obj.data) cleanShowCards(obj.data);
    return obj;
  };

  const cleanKingKong = (obj) => {
    if (!isObj(obj?.data)) return obj;
    for (const k of ["kingKongs", "operations"]) {
      if (!Array.isArray(obj.data[k])) continue;
      for (const item of obj.data[k]) {
        if (isObj(item) && "subscript" in item) item.subscript = null;
      }
    }
    return obj;
  };

  // ==================== 搜索 ====================

  const getBlockedSearchTypes = (cfg) => {
    const blocked = new Set();
    if (cfg.searchResultVideo) blocked.add(8);
    if (cfg.searchResultNews) blocked.add(4);
    if (cfg.searchExtraTabs) {
      blocked.add(11);
      blocked.add(14);
    }
    return blocked;
  };

  const cleanSearchTabs = (obj, cfg) => {
    if (!Array.isArray(obj?.data?.tabs)) return obj;
    const blocked = getBlockedSearchTypes(cfg);
    if (blocked.size === 0) return obj;
    obj.data.tabs = obj.data.tabs
      .filter((t) => isObj(t) && !blocked.has(t.tabType))
      .map((t) => {
        if (t.tabType === -1 && Array.isArray(t.stype)) {
          t.stype = t.stype.filter((s) => s && !blocked.has(s.type));
        }
        return t;
      });
    return obj;
  };

  const cleanSearchList = (obj, cfg) => {
    if (!isObj(obj)) return obj;
    const blocked = getBlockedSearchTypes(cfg);
    const strip = (node) => {
      if (!isObj(node)) return;
      if ("banner" in node) node.banner = null;
      if ("bannerModel" in node) node.bannerModel = null;
      if (Array.isArray(node.banners)) node.banners = [];
      if (cfg.searchResultVideo) {
        delete node.videos;
        delete node.video;
        delete node.smallVideos;
      }
      if (cfg.searchResultNews) {
        delete node.news;
        delete node.newsList;
        delete node.articles;
        delete node.topics;
        delete node.information;
      }
      if (blocked.size > 0) {
        for (const k of ["list", "units", "sections", "results"]) {
          if (!Array.isArray(node[k])) continue;
          node[k] = node[k].filter(
            (i) =>
              !isObj(i) ||
              !(
                (typeof i.type === "number" && blocked.has(i.type)) ||
                (typeof i.stype === "number" && blocked.has(i.stype)) ||
                (typeof i.unitType === "number" && blocked.has(i.unitType))
              )
          );
        }
      }
    };
    strip(obj);
    if (isObj(obj.data)) strip(obj.data);
    return obj;
  };

  // ==================== 电影详情 / 影评 / 视频 ====================

  const cleanHotTopic = (obj, url) => {
    if (!isObj(obj)) return obj;
    if (/tagAndTopic\.json/.test(url)) {
      if (Array.isArray(obj.data)) {
        obj.data = obj.data.filter((i) => !isObj(i) || i.type !== 2);
        return obj;
      }
      const clearObj = (node) => {
        if (!isObj(node)) return;
        for (const k of ["topics", "hotTopics", "topicList", "commentsTopic", "hotTopicList"]) {
          if (Array.isArray(node[k])) node[k] = [];
        }
      };
      clearObj(obj);
      if (isObj(obj.data)) clearObj(obj.data);
      return obj;
    }

    if (Array.isArray(obj.data)) {
      obj.data = [];
    } else {
      const clearAll = (node) => {
        if (!isObj(node)) return;
        for (const k of [
          "list",
          "items",
          "topics",
          "hotTopics",
          "topicList",
          "hotTopicList",
          "actionList",
          "commentsTopic",
        ]) {
          if (Array.isArray(node[k])) node[k] = [];
        }
        if (isObj(node.paging)) {
          node.paging.hasMore = false;
          if ("total" in node.paging) node.paging.total = 0;
        }
      };
      clearAll(obj);
      if (isObj(obj.data)) clearAll(obj.data);
    }
    return obj;
  };

  const cleanRelatedNews = (obj) => {
    if (!isObj(obj)) return obj;
    if (Array.isArray(obj.data)) {
      obj.data = [];
      return obj;
    }
    const strip = (node) => {
      if (!isObj(node)) return;
      for (const k of ["newsList", "feeds", "list", "topNews", "items"]) {
        if (Array.isArray(node[k])) node[k] = [];
      }
      if (isObj(node.paging)) {
        node.paging.hasMore = false;
        if ("total" in node.paging) node.paging.total = 0;
      }
    };
    strip(obj);
    if (isObj(obj.data)) strip(obj.data);
    return obj;
  };

  const cleanRelatedMovies = (obj) => {
    if (!isObj(obj)) return obj;
    if (Array.isArray(obj.data)) {
      obj.data = [];
    } else if (isObj(obj.data)) {
      for (const k of ["movies", "list", "items", "relatedMovies", "relatedFilm"]) {
        if (Array.isArray(obj.data[k])) obj.data[k] = [];
      }
      if (isObj(obj.data.paging)) obj.data.paging.hasMore = false;
    }
    return obj;
  };

  const cleanMovieDetail = (obj, cfg) => {
    if (!isObj(obj)) return obj;
    const isBlockedFeature = (item) => {
      if (!isObj(item)) return false;
      const meta = `${item.type || ""} ${item.key || ""} ${item.name || ""} ${item.title || ""}`;
      return (
        (cfg.movieRelatedMovies && /relatedFilm|relatedMovie|喜欢这部电影|相关影片/i.test(meta)) ||
        (cfg.movieRelatedNews && /relatedNews|相关快讯|相关资讯/i.test(meta)) ||
        (cfg.movieHotTopic && /hotTopic|热议话题/i.test(meta))
      );
    };

    const strip = (node) => {
      if (!isObj(node)) return;
      if (cfg.movieRelatedMovies) {
        for (const k of ["relatedFilm", "relatedMovies", "relatedMovie", "likeMovies", "recommendMovies"]) {
          if (k in node) node[k] = Array.isArray(node[k]) ? [] : null;
        }
      }
      if (cfg.movieRelatedNews) {
        for (const k of ["relatedNews", "newsList", "news"]) {
          if (k in node) node[k] = Array.isArray(node[k]) ? [] : null;
        }
      }
      if (cfg.movieHotTopic) {
        for (const k of ["hotTopic", "hotTopics", "topicList"]) {
          if (k in node) node[k] = Array.isArray(node[k]) ? [] : null;
        }
      }
      if (cfg.moviePosterAnim && "egg" in node) node.egg = false;
      if (isObj(node.movieExtraVO)) {
        if (cfg.moviePosterAnim) {
          delete node.movieExtraVO.mainPoster;
          delete node.movieExtraVO.subImageVO;
          delete node.movieExtraVO.topHorizontalPoster;
          delete node.movieExtraVO.wishAnimation;
        }
        if (cfg.movieExtraClean) delete node.movieExtraVO.envelope;
      }
      if (cfg.movieBonusClean) {
        if ("couponLabel" in node) node.couponLabel = "";
        if ("chiefBonus" in node) node.chiefBonus = null;
        if ("bonusInfo" in node) node.bonusInfo = null;
        if ("activityInfo" in node) node.activityInfo = null;
        if (isObj(node.showStateButton) && "contentImg" in node.showStateButton) {
          node.showStateButton.contentImg = "";
        }
      }
    };

    strip(obj);
    if (Array.isArray(obj.data)) {
      obj.data = obj.data.filter((i) => !isBlockedFeature(i));
    } else if (isObj(obj.data)) {
      strip(obj.data);
      if (isObj(obj.data.movie)) strip(obj.data.movie);
      if (isObj(obj.data.detailMovie)) strip(obj.data.detailMovie);
      for (const k of ["list", "items", "features", "modules"]) {
        if (Array.isArray(obj.data[k])) {
          obj.data[k] = obj.data[k].filter((i) => !isBlockedFeature(i));
        }
      }
    }
    return obj;
  };

  const cleanMoviePosters = (obj) => {
    if (!isObj(obj?.data)) return obj;
    if ("chiefBonus" in obj.data) obj.data.chiefBonus = {};
    if (Array.isArray(obj.data.recommendAds)) obj.data.recommendAds = [];
    for (const k of ["hot", "coming", "movies"]) {
      if (!Array.isArray(obj.data[k])) continue;
      for (const m of obj.data[k]) {
        if (!isObj(m)) continue;
        delete m.movieExtraVO;
        if ("hasPromotionTag" in m) m.hasPromotionTag = false;
        if ("haspromotionTag" in m) m.haspromotionTag = false;
        if ("personalityLabel" in m) m.personalityLabel = "";
        if (isObj(m.showStateButton) && "contentImg" in m.showStateButton) {
          m.showStateButton.contentImg = "";
        }
      }
    }
    return obj;
  };

  const cleanMovieBonus = (obj, url) => {
    if (!isObj(obj?.data)) return obj;
    if (/\/mmdb\/support\/movie\/detail\/coupon\.json/.test(url)) {
      obj.data = {};
      return obj;
    }
    if ("hasActivity" in obj.data) obj.data.hasActivity = false;
    if ("hasBonus" in obj.data) obj.data.hasBonus = false;
    if ("activityInfo" in obj.data) obj.data.activityInfo = null;
    if ("bonusInfo" in obj.data) obj.data.bonusInfo = null;
    return obj;
  };

  const cleanComments = (obj) => {
    if (!isObj(obj?.data)) return obj;
    for (const k of ["comments", "hotComments", "cmts", "hcmts"]) {
      if (!Array.isArray(obj.data[k])) continue;
      for (const c of obj.data[k]) {
        if (!isObj(c)) continue;
        c.imax = false;
        delete c.extInfo;
        if (Array.isArray(c.tagList)) c.tagList = [];
        if ("vipInfo" in c) c.vipInfo = "";
        if ("vipType" in c) c.vipType = 0;
      }
    }
    if (Array.isArray(obj.data.filmReviews)) {
      for (const r of obj.data.filmReviews) {
        if (!isObj(r?.author)) continue;
        r.author.certificateIcon = "";
        r.author.certificateName = "";
        r.author.vipInfo = "";
        r.author.vipType = 0;
      }
    }
    return obj;
  };

  // ==================== 影院 / 场次 / 选座 ====================

  const cleanCinemas = (obj) => {
    if (!Array.isArray(obj?.data?.cinemas)) return obj;
    for (const c of obj.data.cinemas) {
      if (!isObj(c)) continue;
      const keep = new Set(["退", "改签", "可退票", "可改签"]);
      if (isObj(c.tag)) {
        if (Array.isArray(c.tag.hallType)) {
          for (const h of c.tag.hallType) if (h) keep.add(h);
        }
        if (Array.isArray(c.tag.hallTypeVOList)) {
          for (const h of c.tag.hallTypeVOList) if (h?.name) keep.add(h.name);
        }
        for (const k of ["snack", "pickUpDerivative", "deal", "cityCardTag"]) {
          if (k in c.tag) c.tag[k] = 0;
        }
        if ("vipTag" in c.tag) c.tag.vipTag = "";
        if ("giftTag" in c.tag) c.tag.giftTag = "";
      }
      if (Array.isArray(c.labels)) {
        c.labels = c.labels.filter((l) => isObj(l) && keep.has(l.name));
      }
      if (Array.isArray(c.cinemaLabelResource)) {
        c.cinemaLabelResource = c.cinemaLabelResource.filter(
          (l) =>
            isObj(l) &&
            (keep.has(l.desc) ||
              /厅$|IMAX|CINITY|LUXE|RealD|4DX|Dolby|巨幕/i.test(String(l.desc || "")))
        );
      }
      if (Array.isArray(c.cinemaNameLabelResource)) c.cinemaNameLabelResource = [];
      if ("userVipInfo" in c) c.userVipInfo = null;
      if (isObj(c.promotion)) {
        for (const k of Object.keys(c.promotion)) c.promotion[k] = "";
      }
      if (Array.isArray(c.promotionTag)) c.promotionTag = [];
      if ("fullReduceTag" in c) c.fullReduceTag = null;
    }
    return obj;
  };

  const cleanCinemaShows = (obj) => {
    if (!isObj(obj?.data)) return obj;
    if (Array.isArray(obj.data.vipInfo)) obj.data.vipInfo = [];
    if (Array.isArray(obj.data.cityCardInfo)) obj.data.cityCardInfo = [];
    if (!Array.isArray(obj.data.movies)) return obj;

    for (const m of obj.data.movies) {
      if (!isObj(m)) continue;
      if ("preferential" in m) m.preferential = 0;
      if ("preferentialTag" in m) m.preferentialTag = null;
      if (Array.isArray(m.labelResource)) m.labelResource = [];
      if ("chiefBonus" in m) m.chiefBonus = null;
      if (!Array.isArray(m.shows)) continue;

      for (const s of m.shows) {
        if (!isObj(s)) continue;
        if ("preferential" in s) s.preferential = 0;
        if ("preferentialTag" in s) s.preferentialTag = null;
        if (Array.isArray(s.labelResource)) s.labelResource = [];
        if (Array.isArray(s.preInfo)) s.preInfo = [];
        if (!Array.isArray(s.plist)) continue;

        for (const p of s.plist) {
          if (!isObj(p)) continue;
          for (const k of [
            "vipPrice",
            "vipDisPrice",
            "vipPriceName",
            "vipPriceNameNew",
            "vipPriceSuffix",
            "extraDesc",
            "extraDescNew",
            "showTag",
          ]) {
            if (k in p) p[k] = "";
          }
          if ("priceContentDetail" in p) p.priceContentDetail = null;
          if (Array.isArray(p.labelResource)) p.labelResource = [];
        }
      }
    }
    return obj;
  };

  // ==================== 路由分发 ====================

  const url = $request.url || "";

  if (/^https?:\/\/mapi\.dianping\.com\/mapi\/networktunnel\.bin/.test(url)) {
    const h = $request.headers || {};
    const ua = h["User-Agent"] || h["user-agent"] || "";
    $done(!ua || /MeituanMovie|com\.meituan\.imovie/i.test(ua) ? { body: b64ToBytes(TUNNEL_BIN_B64) } : {});
    return;
  }

  if (/\/intelligent\/opening-popup\/query\.json/.test(url)) {
    $done({
      body: '{"success":true,"code":0,"message":null,"data":{"type":null,"performances":[],"movieOrders":[]}}',
    });
    return;
  }

  if (/\/mmdb\/support\/entrance\/notification\.json/.test(url)) {
    $done({ body: '{"success":true}' });
    return;
  }

  const body = $response.body;
  if (!body || typeof body !== "string") {
    $done({});
    return;
  }

  const parse = () => {
    try {
      return JSON.parse(body);
    } catch {
      return null;
    }
  };

  const finish = (obj) => $done(obj ? { body: JSON.stringify(obj) } : {});
  const cfg = getConfig();

  if (/^https?:\/\/portal-portm\.meituan\.com\/horn_ios(?:\/mergeRequest)?(?:\?|$)/.test(url)) {
    if (!/packageName=com\.meituan\.imovie(?:&|$)/.test(url)) return $done({});
    const obj = parse();
    return finish(obj && handleHorn(obj, url));
  }

  if (/^https?:\/\/ad\.maoyan\.com\//.test(url)) {
    const obj = parse();
    return finish(obj && { success: true, code: 0, message: null, data: Array.isArray(obj.data) ? [] : null });
  }

  if (/\/api\/alert\/getUpdates\.json/.test(url)) {
    const obj = parse();
    if (isObj(obj?.data?.texts)) {
      obj.data.texts.may_launch_ad_show_max_count = "0";
      obj.data.texts.may_launch_ad_become_active_show_time = "9999999";
      obj.data.texts.may_tabbar_ad_become_active_refresh_time = "9999999";
      obj.data.texts.may_show_youyi_banner = "0";
      obj.data.texts.may_load_youyi_sdk = "0";
      obj.data.texts.may_launch_ad_is_skip_once = "1";
      obj.data.texts.may_main_pop_upstairs_switch1 = "off";
      return finish(obj);
    }
    return $done({});
  }

  if (/\/api\/config\/getOperates\.json/.test(url)) {
    const obj = parse();
    if (Array.isArray(obj?.data?.actions) && obj.data.actions.length > 0) {
      obj.data.actions = [];
      return finish(obj);
    }
    return $done({});
  }

  if (/\/operation\/v[23]\/queryAd\.json/.test(url)) {
    const obj = parse();
    return finish(obj && cleanQueryAd(obj, cfg));
  }

  if (/\/operation\/reservation\/list\.json/.test(url)) {
    if (!cfg.homeDiscountCard && !cfg.homeBroadcast) return $done({});
    const obj = parse();
    if (isObj(obj?.data)) {
      if (cfg.homeDiscountCard) obj.data.discountAd = null;
      if (cfg.homeBroadcast) obj.data.showBroadcastStation = null;
      return finish(obj);
    }
    return $done({});
  }

  if (/\/asset\/integration\/user\/coupon\/queryUserAsset\.json/.test(url)) {
    const obj = parse();
    if (isObj(obj?.data?.miaoCoinInfo) && obj.data.miaoCoinInfo.tagMessage) {
      obj.data.miaoCoinInfo.tagMessage = "";
      return finish(obj);
    }
    return $done({});
  }

  if (
    /\/media\/activity\/ad\//.test(url) ||
    /\/avitrade\/gateway\/tag\/popus\/cinemapoint\.json/.test(url) ||
    /\/market\/user\/coupon\/couponReceive\.json/.test(url) ||
    /\/my\/ianvs\/categoryChannel\/giantFloor/.test(url) ||
    /\/myshow\/ajax\/tx\/yellowStrip\/query/.test(url)
  ) {
    const obj = parse();
    if (isObj(obj) && obj.data !== null) {
      obj.data = null;
      return finish(obj);
    }
    return $done({});
  }

  if (/\/sns\/user\/mine\/tip\.json/.test(url)) {
    const obj = parse();
    if (isObj(obj?.data?.coupon)) {
      obj.data.coupon.hasNew = 0;
      obj.data.coupon.ts = 0;
      return finish(obj);
    }
    return $done({});
  }

  if (/\/goods\/queryItemForHomePage\.json/.test(url)) {
    if (!cfg.homeGoodsFloor) return $done({});
    const obj = parse();
    if (Array.isArray(obj?.data)) {
      obj.data = [];
      return finish(obj);
    }
    return $done({});
  }

  if (/\/goods\/queryDealList\.json/.test(url)) {
    if (!cfg.cinemaShowClean) return $done({});
    const obj = parse();
    if (isObj(obj?.data)) {
      if (Array.isArray(obj.data.divideDealList)) obj.data.divideDealList = [];
      if (Array.isArray(obj.data.dealList)) obj.data.dealList = [];
      if ("activity" in obj.data) obj.data.activity = null;
      if ("totalCount" in obj.data) obj.data.totalCount = 0;
      if ("showCount" in obj.data) obj.data.showCount = 0;
      return finish(obj);
    }
    return $done({});
  }

  if (/\/avitrade\/gateway\/attractions\/homes\/sights\.json/.test(url)) {
    if (!cfg.homeSightsFloor && !cfg.homePosterClean) return $done({});
    const obj = parse();
    return finish(obj && cleanSights(obj, cfg));
  }

  if (/\/avitrade\/gateway\/resk\/project\/list\.json/.test(url)) {
    if (!cfg.homeMustSeeFloor) return $done({});
    const obj = parse();
    if (Array.isArray(obj?.data?.projects)) {
      obj.data.projects = [];
      return finish(obj);
    }
    return $done({});
  }

  if (/\/my\/ianvs\/movie\/(?:mustSeeShows\/v2|hotShows)/.test(url)) {
    if (!cfg.homeMustSeeFloor && !cfg.homePosterClean) return $done({});
    const obj = parse();
    if (Array.isArray(obj?.data?.recordList)) {
      if (cfg.homeMustSeeFloor) {
        obj.data.recordList = [];
      } else if (cfg.homePosterClean) {
        for (const item of obj.data.recordList) {
          if (isObj(item) && Array.isArray(item.celebrityVOList) && item.celebrityVOList.length > 1) {
            item.celebrityVOList = [item.celebrityVOList[0]];
          }
        }
      }
      return finish(obj);
    }
    return $done({});
  }

  if (/\/myshow\/ajax\/ad\/detail/.test(url)) {
    const obj = parse();
    return finish(obj && cleanShowAdDetail(obj, cfg));
  }

  if (/\/myshow\/ajax\/position\/detail/.test(url)) {
    const obj = parse();
    if (Array.isArray(obj?.data)) {
      for (const item of obj.data) {
        if (item && Array.isArray(item.adVOList)) item.adVOList = [];
      }
      return finish(obj);
    }
    return $done({});
  }

  if (/\/my\/ianvs\/homePage\/kingKong\/detail/.test(url)) {
    if (!cfg.showNavBadge) return $done({});
    const obj = parse();
    return finish(obj && cleanKingKong(obj));
  }

  if (/\/my\/odea\/project\/detail/.test(url)) {
    if (!cfg.showNavBadge) return $done({});
    const obj = parse();
    return finish(obj && cleanShowDetail(obj));
  }

  if (
    /\/myshow\/ajax\/performances\/rob\/main/.test(url) ||
    /\/my\/ianvs\/calendarFloor\/(?:earlyBird|specialOffer)/.test(url) ||
    /\/myshow\/ajax\/popular\/performances\//.test(url)
  ) {
    if (!cfg.showNavBadge) return $done({});
    const obj = parse();
    if (obj?.data) {
      cleanShowCards(obj.data);
      return finish(obj);
    }
    return $done({});
  }

  if (/\/my\/ianvs\/(?:dailyCouponGroup\/floor|(?:homePage|categoryChannel)\/tourWish)/.test(url)) {
    if (!cfg.showExtraFloors) return $done({});
    const obj = parse();
    if (isObj(obj)) {
      obj.data = null;
      return finish(obj);
    }
    return $done({});
  }

  if (/\/myshow\/ajax\/recommend\/(?:performances|groupPurchase\/list|brand\/query|algoBillBoard\/list)/.test(url)) {
    if (!cfg.showFeatured && !cfg.showNavBadge) return $done({});
    const obj = parse();
    return finish(obj && cleanShowFeatured(obj, cfg));
  }

  if (/\/sns\/common\/feed\/channel\/type\.json/.test(url)) {
    const obj = parse();
    return finish(obj && cleanHomeFloors(obj, cfg));
  }

  if (/\/sns\/common\/feed\/channel\/v3\/type\.json/.test(url)) {
    if (!cfg.homeWaterfall) return $done({});
    const obj = parse();
    if (Array.isArray(obj?.data)) {
      obj.data = [{ id: 0, isDefaultChannel: 1, name: "", sort: 1 }];
      return finish(obj);
    }
    return $done({});
  }

  if (/\/sns\/common\/feed\/(?:channel\/(?:v3\/)?(?:list|recommend)|overseas\/list)\.json/.test(url)) {
    const obj = parse();
    return finish(obj && cleanFeedList(obj, url, cfg));
  }

  if (/\/(?:mmdb\/movie\/movieCard|sns\/common\/video\/commend\/movie\/card)\.json/.test(url)) {
    if (!cfg.videoBuyClean) return $done({});
    const obj = parse();
    if (isObj(obj?.data)) {
      if (/\/mmdb\/movie\/movieCard\.json/.test(url)) {
        if ("showStateButton" in obj.data) obj.data.showStateButton = null;
        if ("showSt" in obj.data) obj.data.showSt = 0;
      } else if ("movieCardVO" in obj.data) {
        obj.data.movieCardVO = null;
      }
      return finish(obj);
    }
    return $done({});
  }

  if (/\/mmdb\/core\/movie\/hotWords(?:V2)?\.json/.test(url)) {
    if (!cfg.searchHotWords) return $done({});
    const obj = parse();
    if (isObj(obj?.data)) {
      if (Array.isArray(obj.data.hotWords)) obj.data.hotWords = [];
      if ("size" in obj.data) obj.data.size = 0;
      return finish(obj);
    }
    return $done({});
  }

  if (/\/mmdb\/core\/hot\/search\/ranking\.json/.test(url)) {
    if (!cfg.searchRanking) return $done({});
    const obj = parse();
    if (obj?.data) {
      obj.data = {};
      return finish(obj);
    }
    return $done({});
  }

  if (/\/mmdb\/support\/entrance\/boardSights\.json/.test(url)) {
    if (!cfg.searchBoardSights) return $done({});
    const obj = parse();
    if (Array.isArray(obj?.data?.tileAreaData?.tileAreaList)) {
      obj.data.tileAreaData.tileAreaList = [];
      return finish(obj);
    }
    return $done({});
  }

  if (/\/mmdb\/search\/integrated\/tabs(?:V2)?\.json/.test(url)) {
    if (!cfg.searchResultVideo && !cfg.searchResultNews && !cfg.searchExtraTabs) return $done({});
    const obj = parse();
    return finish(obj && cleanSearchTabs(obj, cfg));
  }

  if (/\/mmdb\/search\/integrated\/keyword\/(?:v1\/)?list\.json/.test(url)) {
    const obj = parse();
    return finish(obj && cleanSearchList(obj, cfg));
  }

  if (
    /\/(?:mmdb\/support\/hotTopic\/list|review\/topic\/hotList|review\/v2\/comments\/movie\/(?:commentsTopic|tagAndTopic))\.json/.test(
      url
    )
  ) {
    if (!cfg.movieHotTopic) return $done({});
    const obj = parse();
    return finish(obj && cleanHotTopic(obj, url));
  }

  if (/\/sns\/news\/v3\/type\/\d+\/target\/\d+(?:\/top)?\.json/.test(url)) {
    if (!cfg.movieRelatedNews) return $done({});
    const obj = parse();
    return finish(obj && cleanRelatedNews(obj));
  }

  if (/\/mmdb\/movie\/(?:like\/list|\d+\/feature\/related[^/]*)\.json/.test(url)) {
    if (!cfg.movieRelatedMovies) return $done({});
    const obj = parse();
    return finish(obj && cleanRelatedMovies(obj));
  }

  if (/\/mmdb\/movie\/tips\/\d+\/list\.json/.test(url)) {
    if (!cfg.moviePosterAnim) return $done({});
    const obj = parse();
    if (Array.isArray(obj?.data?.tips)) {
      obj.data.tips = [];
      return finish(obj);
    }
    return $done({});
  }

  if (/\/mmdb\/movie\/(?:v5\/\d+|\d+\/feature\/v2\/list)\.json/.test(url)) {
    const obj = parse();
    return finish(obj && cleanMovieDetail(obj, cfg));
  }

  if (
    /\/(?:mmdb\/movie\/(?:v5\/list\/hot|home\/list\/rt\/order\/coming|v1\/list\/wish\/order\/coming)|mmdb\/core\/v1\/imported\/list)\.json/.test(
      url
    )
  ) {
    if (!cfg.homePosterClean) return $done({});
    const obj = parse();
    return finish(obj && cleanMoviePosters(obj));
  }

  if (/\/mmdb\/support\/movie\/publicity\/v2\/area\.json/.test(url)) {
    if (!cfg.moviePublicity) return $done({});
    const obj = parse();
    if (Array.isArray(obj?.data?.list)) {
      obj.data.list = [];
      return finish(obj);
    }
    return $done({});
  }

  if (/\/(?:market\/chief\/bonus\/(?:activity|drawV2)|mmdb\/support\/movie\/detail\/coupon)\.json/.test(url)) {
    if (!cfg.movieBonusClean) return $done({});
    const obj = parse();
    return finish(obj && cleanMovieBonus(obj, url));
  }

  if (/\/review\/movie\/wish\/records\.json/.test(url)) {
    if (!cfg.movieExtraClean) return $done({});
    const obj = parse();
    if (Array.isArray(obj?.data)) {
      obj.data = [];
      return finish(obj);
    }
    return $done({});
  }

  if (/\/(?:review\/v2\/comments|sns\/movie\/\d+\/filmReview\/top)\.json/.test(url)) {
    if (!cfg.movieCommentBadge) return $done({});
    const obj = parse();
    return finish(obj && cleanComments(obj));
  }

  if (/\/mmcs\/cinema\/item\/movie\/showdays\.json/.test(url)) {
    if (!cfg.cinemaShowdayBadge) return $done({});
    const obj = parse();
    if (Array.isArray(obj?.data?.dates)) {
      for (const d of obj.data.dates) if (isObj(d)) d.labelResource = null;
      return finish(obj);
    }
    return $done({});
  }

  if (/\/mmcs\/cinema\/item\/movie\/select\.json/.test(url)) {
    if (!cfg.cinemaFilterClean) return $done({});
    const obj = parse();
    if (Array.isArray(obj?.data?.selectItems)) {
      obj.data.selectItems = obj.data.selectItems.filter(
        (i) => i && i.type !== "pre" && i.type !== "serve"
      );
      return finish(obj);
    }
    return $done({});
  }

  if (/\/(?:mmcs\/cinema\/(?:v\d+\/select\/cinemas|movie\/cinemas)\.json|asgard\/hotCinema\/cinemaList)/.test(url)) {
    if (!cfg.cinemaClean) return $done({});
    const obj = parse();
    return finish(obj && cleanCinemas(obj));
  }

  if (/\/mmcs\/cinema\/v\d+\/cinema\.json/.test(url)) {
    if (!cfg.cinemaShowClean) return $done({});
    const obj = parse();
    if (isObj(obj?.data)) {
      for (const k of [
        "saleInfo",
        "vipInfo",
        "couponInfo",
        "cinemaCouponPackInfo",
        "goodsActivityInfo",
        "activityCellInfo",
      ]) {
        if (k in obj.data) obj.data[k] = null;
      }
      return finish(obj);
    }
    return $done({});
  }

  if (/\/mmcs\/show\/v2\/cinema\/shows\.json/.test(url)) {
    if (!cfg.cinemaShowClean) return $done({});
    const obj = parse();
    return finish(obj && cleanCinemaShows(obj));
  }

  if (/\/seat\/v8\/show\/seats\.json/.test(url)) {
    if (!cfg.seatNoticeClean) return $done({});
    const obj = parse();
    if (isObj(obj?.data?.reminder)) {
      if (Array.isArray(obj.data.reminder.notice)) obj.data.reminder.notice = [];
      if ("defaultReminder" in obj.data.reminder) obj.data.reminder.defaultReminder = "";
      if ("popUpReminder" in obj.data.reminder) obj.data.reminder.popUpReminder = "";
      return finish(obj);
    }
    return $done({});
  }

  $done({});
})();