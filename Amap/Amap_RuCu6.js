// 更新日期：2026-12-14 22:22:00
(() => {
  const raw = $response?.body;
  if (!raw) return $done({});

  const url = $request?.url || "";
  let obj;
  try {
    obj = JSON.parse(raw);
  } catch (e) {
    return $done({});
  }
  if (!obj || typeof obj !== "object") return $done({});

  let modified = false;

  const delKey = (target, key) => {
    if (target && typeof target === "object" && Object.prototype.hasOwnProperty.call(target, key)) {
      delete target[key];
      modified = true;
    }
  };

  const delKeys = (target, keys) => {
    if (!target || typeof target !== "object") return;
    for (const key of keys) {
      if (Object.prototype.hasOwnProperty.call(target, key)) {
        delete target[key];
        modified = true;
      }
    }
  };

  const clearArr = (target, key) => {
    if (Array.isArray(target?.[key]) && target[key].length > 0) {
      target[key] = [];
      modified = true;
    }
  };

  const clearObj = (target, key) => {
    const val = target?.[key];
    if (val && typeof val === "object" && (Array.isArray(val) || Object.keys(val).length > 0)) {
      target[key] = {};
      modified = true;
    }
  };

  const filterArr = (target, key, predicate) => {
    if (!Array.isArray(target?.[key]) || target[key].length === 0) return;
    const next = target[key].filter(predicate);
    if (next.length !== target[key].length) {
      target[key] = next;
      modified = true;
    }
  };

  try {
    if (url.includes("/aos/perception/publicTravel/beforeNavi")) {
      clearArr(obj?.data?.common_data?.bus_plan_bottom_event, "data"); // 公交出行 底部卡路里数值
      clearArr(obj?.data?.common_data?.bus_plan_bottom_tips, "data"); // 公交出行 底部营商推广
      clearArr(obj?.data?.common_data?.bus_plan_segment_event, "data"); // 公交出行 中转站 卡路里数值
      clearArr(obj?.data?.front_end, "assistant"); // 导航选择路线页面 左上角动图
    } else if (url.includes("/boss/car/order/content_info")) {
      // 打车页面
      const luban = obj?.data?.lubanData;
      if (luban && typeof luban === "object") {
        clearArr(luban.benefitsCard, "dataList"); // 打车权益
        clearArr(luban.popup, "dataList"); // 优惠弹窗
        clearArr(luban.skin, "dataList"); // oss营销皮肤
        delKey(luban, "kingToolBoxBubble"); // 金刚位气泡提示（来自可莉）
        const keepTools = new Set([
          "dache_toolbox_GDIntercity",
          "dache_toolbox_hitch",
          "dache_toolbox_chauffeur",
          "dache_toolbox_quality",
          "dache_toolbox_charterCar"
        ]);
        if (Array.isArray(luban.kingToolSort?.dataList)) {
          // 金刚位排序白名单（来自可莉）
          for (const item of luban.kingToolSort.dataList) {
            filterArr(item?.biz, "kingToolIdList", (id) => keepTools.has(id));
          }
        }
        // 金刚位工具箱白名单（来自可莉）
        filterArr(luban.kingToolBox, "dataList", (item) => Boolean(item?.biz && keepTools.has(item.biz.id)));
      }
      clearArr(obj?.data?.matrixData?.c3DiversionCard, "dataList"); // 打车订单附近景点推荐列表
      clearArr(obj?.data?.matrixData?.DiversionCard, "dataList"); // 打车订单附近景点推荐列表
    } else if (url.includes("/boss/order_web/friendly_information")) {
      // 打车页面
      delKeys(obj?.data?.["105"], [
        "banners",
        "carouselTips",
        "integratedBanners",
        "integratedTips",
        "skins",
        "skinAndTips",
        "tips"
      ]);
    } else if (url.includes("/bus/plan/integrate")) {
      // 公交列表
      clearArr(obj?.data?.banner_lists, "data"); // 顶部滚动横图
      clearArr(obj?.data?.banner_lists, "tips");
      clearArr(obj?.data?.mixed_plans?.data, "taxiPlans"); // 推广打车出行
    } else if (url.includes("/c3frontend/af-launch/page/main")) {
      // 步行导航结束推广卡片
      clearObj(obj?.data?.modules?.C1EndNaviEngine, "data");
    } else if (url.includes("/c3frontend/af-nearby/nearby")) {
      // 附近页面
      clearObj(obj?.data?.modules, "banner"); // 横版推广图片
      clearObj(obj?.data?.modules, "contentPoster"); // 写笔记
    } else if (url.includes("/faas/amap-navigation/card-service-plan-home")) {
      // 路线规划页：有 schema 参数的为推广
      filterArr(obj?.data, "children", (i) => i && !Object.prototype.hasOwnProperty.call(i, "schema"));
    } else if (url.includes("/faas/amap-navigation/main-page")) {
      // 首页底部卡片
      filterArr(
        obj?.data,
        "cardList",
        (i) =>
          i?.dataKey === "ContinueNavigationCard" || // 继续导航
          i?.dataKey === "FrequentLocation" || // 常去地点
          i?.dataKey === "LoginCard" // 登录卡片
      );
      filterArr(
        obj?.data,
        "mapBizList",
        (i) => i?.dataKey === "FindCarVirtualCard" // 显示关联车辆位置
      );
    } else if (url.includes("/opc/tools/list")) {
      // 工具箱列表去红点与推广项（来自可莉）
      if (Array.isArray(obj?.data?.category)) {
        for (const cat of obj.data.category) {
          if (!Array.isArray(cat?.tools)) continue;
          filterArr(cat, "tools", (tool) => !(tool && typeof tool === "object" && String(tool.id) === "547"));
          for (const tool of cat.tools) {
            delKey(tool, "tips");
          }
        }
      }
    } else if (url.includes("/perception/drive/routeInfo")) {
      // 导航详情页
      filterArr(obj?.data?.tbt, "event", (i) => !/ads-\d+/.test(i?.dynamic_id_s));
      delKey(obj?.data?.front_end, "assistant"); // 助手皮肤
      filterArr(obj?.data?.front_end, "guide_tips", (i) => i?.biz_type !== "music"); // 音乐底栏
      filterArr(obj?.data?.front_end, "download", (i) => !/ads-\d+/.test(i?.dynamic_id_s)); // 导航插播语音广告
    } else if (url.includes("/perception/drive/routePlan")) {
      // 路线规划页
      delKeys(obj?.data?.front_end, [
        "assistant", // 左上角悬浮动图
        "global_guide_data",
        "route_search",
        "start_button_tips" // 开始导航 悬浮提示 全国车道级
      ]);
      filterArr(obj?.data?.tbt, "event", (i) => !/ads-\d+/.test(i?.dynamic_id_s)); // 导航插播语音广告
      filterArr(obj?.data?.front_end, "download", (i) => !/ads-\d+/.test(i?.dynamic_id_s)); // 导航插播语音广告
    } else if (url.includes("/shield/dsp/profile/index/nodefaasv3")) {
      // 我的页面
      delKeys(obj?.data, [
        "tipData",
        "memberInfo", // 成就勋章
        "topMixedCard" // 顶部足迹、贡献卡片
      ]);
      filterArr(obj?.data, "cardList", (i) => i?.dataKey === "MyOrderCard");
    } else if (url.includes("/shield/frogserver/aocs/updatable/")) {
      // 整体图层
      const items = [
        "EndNaviC3AdCard",
        "Naviendpage_Searchwords",
        "SplashScreenControl",
        "TipsTaxiButton", // 选路线页面 打车图标
        "amapCoin",
        "favorites_info", // 收藏夹顶部横图推广
        "feedback_banner", // 店主专属通道
        "footprint", // 足迹
        "his_input_tip",
        "home_business_position_config", // 首页右上角动图
        "hotel_activity",
        "hotel_fillin_opt",
        "hotel_loop",
        // "hotel_portal", // 附近-酒店-页面布局
        "hotel_tipsicon",
        "hotsaleConfig", // 酒店限时抢购
        "landing_page_info", // 发现吃喝玩乐好去处
        "map_weather_switch", // 天气
        "maplayers", // 赏花地图
        "navi_end", // 导航结束 领油滴
        "nearby_business_popup",
        "nearby_map_entry_guide",
        "nearby_map_pull_down_guide",
        "operation_layer", // 首页右上角图层
        "poi_rec",
        // "preword",
        "route_banner", // 搜索路线 免费抽机票
        "routeresult_banner",
        // "search_homepage",
        // "search_keyword",
        // "search_moni",
        // "search_perf",
        // "search_poi_recommend",
        // "search_service_adcode",
        // "search_word",
        "sportsGroupConfig",
        "sportsHealthConfig",
        "sportsHomeConfig",
        "sportsRouteConfig",
        "sportsTaskConfig",
        "sports_walk",
        "small_biz_b2b_kb", // 入驻高德
        "small_biz_case", // 推广
        "small_biz_fun",
        "small_biz_index",
        "small_biz_news",
        "splashscreen",
        "splashview_config",
        "sur_bar", // 十一特惠
        "taxi_activity", // 打车活动
        "testflight_adiu",
        "tf_remind", // tf测试版
        "tips_bar_black_list",
        "vip"
      ];
      if (obj?.data && typeof obj.data === "object") {
        for (const i of items) {
          const cur = obj.data[i];
          if (cur && !(cur.status === 1 && cur.version === "" && cur.value === "")) {
            obj.data[i] = { status: 1, version: "", value: "" };
            modified = true;
          }
        }
      }
    } else if (url.includes("/shield/search/common/coupon/info")) {
      clearObj(obj, "data");
    } else if (url.includes("/shield/search/nearbyrec_smart")) {
      // 附近页面
      const items = ["head", "search_hot_words", "feed_rec"];
      filterArr(obj?.data, "modules", (i) => items.includes(i));
    } else if (url.includes("/shield/search/poi/detail")) {
      // 搜索结果 模块详情（保留 commonGoodsShelf 恢复团购）
      const items = [
        "CouponBanner", // 高德红包
        "CouponPush", // 团购优惠券
        "activityRecommendation", // 高德快报
        // "anchor",
        "adStoreBigBannerModule", // 广告横幅 打车券之类的
        "adv_compliance_info", // 服务提供方
        "adv_gift",
        // "base_info",
        "bigListBizRec", // 周边景点推荐 三张景点大图
        "bottomDescription", // 底部描述 高德酒店 全网比价
        // "brand_introduction",
        "brand_service", // 品牌服务
        "brand_shop_bar",
        // "brand_story",
        "businessQualifications", // 服务须知
        "carServiceCard", // 车主中心
        "checkIn",
        "check_in", // 足迹打卡
        "cityCardFeed", // 景点卡片
        // "cityPhoto", // 城市照片
        "city_discount", // 专业老师在线答疑
        "claim", // 立即认领 管理店铺
        "co_branded_card",
        "collector_guide", // 游玩的图文指南
        "commonAiAgent", // ai门店助手
        // "commonGoodsShelf", // 团购商品货架（保留）
        "commonHkfMiniPortal", // 订火车票
        "common_coupon_bar", // 领券条幅 新客专享 省钱卡
        "common_coupon_card", // 优惠券卡片
        // "companyInfo", // 简介
        "comprehensiveEditEntrance", // 编辑地点信息
        // "consultancy",
        "contributor", // 地点贡献
        // "coupon_allowance",
        // "coupon_entrance",
        "cpt_service_shop", // 买卖二手房
        // "craftsman_entry",
        // "crowd_index", // 人流量情况
        "dayTripList", // 热门一日游
        // "detailFeedCommodity",
        // "detail_bottom_shop_service",
        "discount_commodity", // 优惠团购
        "divergentRecommendModule", // 你可能还喜欢
        "enhanceCustomerServiceFixedBottom", // 品牌服务专区
        "enhanceCustomerServicePoiModule", // 品牌服务专区
        // "evaluate", // 高德出行评分
        // "events",
        "everyOneToSee", // 大家还在看
        "feedback", // 问题反馈
        "first_surround_estate_tab", // 周边小区
        // "floor_guide_second", // 楼层导览
        // "footer_logo",
        "footer_tel_button",
        // "foreclosurehouse",
        // "gallery_info", // 现场照片
        "ggc_entry", // 优惠券横幅
        "hkfMiniPortal", // 订票页面 飞机 火车 汽车
        "hkfCalendarRecommend", // 春节火车票
        "horizontalGoodsShelf",
        "hospital_strategy", // 就医攻略
        "hotPlay", // 热门玩法
        "hot_new_house_estate",
        "hot_shop",
        "hotelCoupon",
        "hotelList", // 热门酒店
        "hotelMustRead", // 订房必读
        // "hotelRooms", // 酒店所有房间
        // "hourHotelRooms", // 钟点房
        "houseAgentService", // 买卖房屋经纪人
        // "houseEvaluationInfo", // 小区居住指数
        "houseList",
        "houseOfficeBrandIntroduction",
        "houseOfficeInfo",
        "houseOfficeNotice",
        "houseOfficeService",
        "houseShelf", // 小区在售房源
        "house_apart_info",
        "house_buying_agent",
        "house_coupon",
        "house_cp_clues",
        "house_cpt_coupon",
        "house_cpt_grab",
        "house_price",
        "house_price_v2", // 小区房屋售价
        "house_rent_sale_agency",
        // "human_traffic", // 人流量情况 有统计图
        "image_banner",
        "kaMarketingCampaign", // 附近品牌动态
        "kaProductMixServiceShelf", // 骑手送药上门
        "ka_not_enter", // 移动办卡 套餐服务
        "legSameIndustryRecEntrance", // 全城最热景点推荐
        "legal_document", // 房源法律信息
        "listBizRec_1",
        "listBizRec_2", // 周边餐饮
        "matrix_banner", // 高德车服
        "merchantSettlement", // 商家店铺管理
        "membership", // 高德菲住卡 会员项目
        "mini_hook_shelf", // 购票迷你模块
        "movie_info", // 优惠购票 景点宣传片
        "multi_page_anchor", // 二级导航菜单 门票 评论 推荐
        // "navbarMore", // 右上角三点
        "nearbyGoodCar", // 附近热门新车
        "nearbyRecommendModule", // 周边推荐
        "nearby_house",
        "nearby_new_house_estate",
        "nearby_office_estate",
        "nearby_old_sell_estate",
        "nearby_play_rec", // 附近玩乐项目
        "newGuest", // 新客专享
        "newRelatedRecommends", // 探索周边
        "new_operation_banner", // 精选活动 高德的推广
        "newsellhouse",
        // "normal_nav_bar", // 右上角图标 客服 反馈
        // "notification",
        "officerenthouse",
        "officesellhouse",
        "official_account", // 其他平台官方账号
        "official_account_hospital", // 官方渠道 支付宝小程序
        "oldsellhouse",
        // "opentime", // 营业时间
        "operation_banner", // 横版图片推广
        "operator_card",
        "packageShelf", // 附近酒景推荐
        "parentBizRec",
        "parentPoiRecEntrance", // 所在商圈
        "platformCustomerCommonModule", // 众安保险赔付
        "platformCustomerComplianceInfo", // 保险公司信息
        "poiDetailBottomBar",
        "poiDetailBottomBarOperation",
        "poiDetailCommonConfig",
        "poiDetailNewBeltCardV2",
        "poiDetailNewBeltV2", // 金秋出行 横幅
        "poiDetailWaterFeed", // 附近景点瀑布流 新
        "poiDetailWaterFeedTitle", // 更多人气好去处 新
        "poster_banner",
        // "poi_intercept",
        "portal_entrance", // 高德旅游版块 引流到旅游频道
        // "question_answer_card", // 问问 地点附近的热门问题
        "quickLink", // 地点详情页图标 酒店 景点 热榜
        "quickLinksPortal", // 房产频道
        "relatedRecommends", // 附近同类型酒店
        // "realtorRealStep",
        "renthouse",
        "rentSaleHouse", // 小区买卖房屋
        "rentsaleagencyv2",
        "rentsaleagencyv3",
        "rentsalehouse",
        "residentialOwners", // 小区业主
        "retainInfo", // 回收二手车
        "reviews", // 用户评价
        // "roomSelect", // 选择订房日期 悬浮菜单
        "sameIndustryRecommendModule",
        "sameIndustry2RecommendModule",
        // "same_price_new_estate",
        "scenic_coupon", // 优惠券过期提示
        "scenic_filter", // 购票悬浮菜单 可定明日 随时退
        // "scenic_guide",
        // "scenic_helper", // 景区助手 开放时间 旺季 淡季
        // "scenic_knowledge",
        "scenic_lifeservices", // 吃住购娱 餐厅 购物
        "scenic_mustplay", // 必游景点 四张景点大图
        // "scenic_parking",
        "scenic_play_guide", // 景区攻略 游玩攻略 交通攻略
        "scenic_recommend", // 景点建议
        // "scenic_route",
        // "scenic_route_intelligent", // 推荐游玩线路
        // "scenic_service",
        // "scenic_ski", // 滑雪攻略 雪道数量 设施及服务
        // "scenic_story",
        // "scenic_ticket", // 购票
        // "scenic_ticket_activity", // 购票活动
        "scenic_voice", // 语音讲解 付费的项目
        "searchPlaMap", // 周边推荐
        "second_surround_estate_tab", // 周边房产
        "service_shop", // 中介门店
        "shopBaseCase", // 小区装修案例
        "shopStdActivity", // 店铺活动
        "shopStructGift", // 礼品广告位
        // "shop_news",
        "shoppingMallEvent", // 逛街必看
        "similarShelfRecommend", // 看过这里的人也喜欢
        "similarShopRecommend", // 附近相似店铺推荐
        "smallListBizRec", // 周边热门酒店
        "smallOrListBizRec",
        "societyPublicExperience", // 地图共建
        "subscription", // 商家号
        // "surroundFacilityInfo", // 小区周边配套
        "surroundHouseTab", // 周边房源
        "surroundOldSellHouse", // 同城二手房
        "surroundRentHouse", // 附近租房
        "surround_facility",
        "surround_facility_new",
        "surround_house_tab",
        "surround_oldsellhouse",
        "surround_renthouse",
        "surround_rentoffice",
        "surround_selloffice",
        "thirdparty_info", // 第三方信息
        // "traffic", // 交通出行 地铁站 公交站 停车场
        "travelGuideRec", // 人气景点 路线 购票
        "uploadBar",
        "upload_bar", // 上传照片
        "verification", // 商家已入驻
        // "video",
        "waistRecEntrance", // 更多人气好去处
        "waterFallFeed", // 附近景点瀑布流
        "waterFallFeedTitle", // 更多人气好去处
        "yellowPageAdRecommendModule" // 淘宝商品推荐
      ];
      delKey(obj?.data?.modules?.combineReviews?.data, "write_comment"); // 写评论赢奖励
      delKeys(obj?.data?.modules, items);
    } else if (url.includes("/shield/search_bff/hotword")) {
      // 搜索框 热榜logo
      clearArr(obj?.data, "headerHotWord");
    } else if (url.includes("/shield/search_poi/search/sp") || url.includes("/shield/search_poi/mps")) {
      if (obj?.data?.list_data) {
        const list = obj.data.list_data.content?.[0];
        if (list) {
          delKeys(list.hookInfo?.data, ["header", "house_info"]); // 详情页底部房产推广
          delKey(list.map_bottom_bar, "hotel"); // 详情页底部订酒店
          delKey(list.poi?.item_info?.tips_bottombar_button, "hotel");
          delKey(list, "tips_operation_info");
          delKey(list.bottom?.bottombar_button, "hotel");
          if (
            (list.card?.card_id === "SearchCardBrand" && list.item_type === "brandAdCard") ||
            (list.card?.card_id === "NearbyGroupBuy" && list.item_type === "toplist") ||
            (list.card?.card_id === "ImageBanner" && list.item_type === "ImageBanner")
          ) {
            delKey(list, "card"); // 搜索页顶部卡片
          }
        }
      } else if (obj?.data?.district?.poi_list) {
        // 搜索列表详情页
        const poi = obj.data.district.poi_list?.[0];
        delKeys(poi, [
          "transportation", // 订票横幅
          "feed_rec_tab" // 景点门票 酒店特惠 特色美食 休闲玩乐
        ]);
      } else if (obj?.data?.modules) {
        const list = obj.data.modules.not_parse_result?.data?.list_data?.content?.[0];
        if (list) {
          delKeys(list.hookInfo?.data, ["header", "house_info"]); // 详情页底部房产推广
          delKey(list.map_bottom_bar, "hotel"); // 详情页底部订酒店
          delKey(list.poi?.item_info?.tips_bottombar_button, "hotel");
          delKey(list, "tips_operation_info"); // 左上角动图推广
          delKey(list.bottom?.bottombar_button, "hotel");
        }
        // brandAdCard广告卡片 toplist_al人气榜单 高德指南
        filterArr(obj.data.modules.list_data?.data, "content", (i) => !["brandAdCard", "toplist_al"].includes(i?.item_type));
      }
    } else if (url.includes("/shield/search_poi/sug")) {
      if (Array.isArray(obj?.tip_list)) {
        filterArr(obj, "tip_list", (item) => {
          const tip = item?.tip;
          return !(
            ["12"].includes(tip?.datatype_spec) ||
            ["ad", "poi_ad", "toplist"].includes(tip?.result_type) ||
            ["ad", "exct_query_sug_merge_theme", "query_sug_merge_theme", "sp"].includes(tip?.task_tag)
          );
        });
      } else if (Array.isArray(obj?.city_list)) {
        for (const item of obj.city_list) {
          filterArr(item, "tip_list", (ii) => {
            const tip = ii?.tip;
            return !(
              ["12"].includes(tip?.datatype_spec) ||
              ["ad", "poi_ad"].includes(tip?.result_type)
            );
          });
        }
      }
    } else if (url.includes("/valueadded/alimama/splash_screen")) {
      // 开屏广告
      if (Array.isArray(obj?.data?.ad)) {
        for (const item of obj.data.ad) {
          if (item?.set?.setting && item.set.setting.display_time !== 0) {
            item.set.setting.display_time = 0;
            modified = true;
          }
          if (Array.isArray(item?.creative)) {
            for (const c of item.creative) {
              if (c && typeof c === "object") {
                if (c.start_time !== 3818332800) {
                  c.start_time = 3818332800; // 2090-12-31 00:00:00
                  modified = true;
                }
                if (c.end_time !== 3818419199) {
                  c.end_time = 3818419199; // 2090-12-31 23:59:59
                  modified = true;
                }
              }
            }
          }
        }
      }
    }

    if (!modified) return $done({});
    return $done({ body: JSON.stringify(obj) });
  } catch (e) {
    console.log(`高德RuCu6脚本异常：${e}`);
    return $done({});
  }
})();