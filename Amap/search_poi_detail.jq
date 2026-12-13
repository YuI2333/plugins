# 更新日期：2026-12-13 09:41:00

# ---------------------------------------------------------------------
# ① 页面骨架
# ---------------------------------------------------------------------
def keep_skeleton:
  IN(
    "baseInfo",                    # 地点本体：名称/坐标/评分/标签/图标
    "poiDetailCommonConfig",       # 详情页通用配置（含上滑引导文案）
    "navbarMore",                  # 右上角更多菜单
    "backToTop",                   # 回到顶部
    "poiDetailBottomBar",          # 底部操作栏（导航/电话/收藏）
    "poiMapModule",                # 地点在哪：地图与静态位置图
    "anchor",                      # 页内锚点跳转
    "reSortContentAndSimilar",     # 内容排序策略开关，本身不是内容
    "comprehensiveEditEntrance",   # 编辑/纠错入口
    "functionZone",                # 功能区（写评价/订座/预约）
    "poiTipBar",                   # 顶部提示条：本店 IM 咨询入口
    "floatTelButton",              # 悬浮电话按钮
    "footer_tel_button",           # 吸底电话按钮
    "footer_retain_button"         # 吸底留存按钮
  );

# ---------------------------------------------------------------------
# ② 图集 / 评价 / UGC
# ---------------------------------------------------------------------
def keep_ugc:
  IN(
    "attractGalleryInfo",          # 顶部图集
    "combineReviews",              # 评价
    "evaluateVO", "reviews",       # 评价数据
    "inviteReview",                # 邀请评价
    "seriousPublicExperience", "societyPublicExperience",
    "poiDetailRankUpCard",         # 榜单/排名
    "travelGuideAndQa",            # 旅行攻略与问答
    "poiDetailAQModule",           # 详情页问答
    "AIStreetTips",                # 扫街锦囊：AI 生成的地点提示
    "expertNote",                  # 达人笔记
    "recommend_food",              # 网友推荐菜：本店菜品
    "shopNews",                    # 本店动态
    "mallNews",                    # 本商场动态
    "shopBaseCase"                 # 本店案例
  );

# ---------------------------------------------------------------------
# ③ 介绍与百科
# ---------------------------------------------------------------------
def keep_intro:
  IN(
    "wikiInfo", "wikiInfoBelow",
    "poiDetailWikiAndLOI"
  );

# ---------------------------------------------------------------------
# ④ 本地点专属数据
# ---------------------------------------------------------------------
def keep_poi_data:
  IN(
    "human_traffic",               # 人流量
    "floorGuideGbf",               # 楼层/商铺导览
    "houseEvaluationInfo",         # 本楼盘测评
    "residentialOwnersVO",         # 本小区业主信息
    "realtorRealStep",             # 本楼盘成交步骤
    "houseOfficeInfo", "houseOfficeService",
    "houseOfficeBrandIntroduction", "houseOfficeNotice",
    "newHouseDetailInfo", "house_apart_info",
    "scenic_mustplay",             # 本景点必玩
    "hotelGraphicDetail", "homestayGraphicDetail",
    "hotelFacilities", "hotelMustRead",
    "shoppingMallEvent"            # 本商场活动
  );

# ---------------------------------------------------------------------
# ⑤ 本店服务与经营内容
# ---------------------------------------------------------------------
def keep_service:
  IN(
    "enhanceIMQuestions",          # 本店咨询引导问题
    "shopBasePerson",              # 本店技师/顾问
    "shopServiceBffvo",            # 本店服务
    "service_process",             # 本店服务流程
    "shopCourseList",              # 本店课程
    "poiDetailJobList", "jobRec",  # 本店招聘
    "shop_vip_card",               # 本店会员卡
    "shopStdActivity",             # 本店活动
    "privateSphereChannel",        # 本店私域渠道
    "kaShopService", "ka_not_enter",
    "company1688Info",             # 本店的 1688 店铺信息
    "thirdparty_info",             # 本店第三方信息
    "expressEntryCard",            # 快捷入口
    "poi_intercept",               # 地点状态提示（停业/迁址等）
    "aiAgentEntry", "commonAiAgent", "poiCardAiAgentEntryV2"
  );

# ---------------------------------------------------------------------
# ⑥ 位置与指引
# ---------------------------------------------------------------------
def keep_guide:
  IN(
    "storeDirections",             # 到店导航
    "shopFindWayGuide"             # 找店指引
  );

# ---------------------------------------------------------------------
# ⑦ 资质与合规
# ---------------------------------------------------------------------
def keep_compliance:
  IN(
    "shopQualifications", "businessQualifications",
    "legal_document", "home_legal_document", "rec_legal_document",
    "business_scope", "governmentInformation",
    "official_account", "merchantSettlement", "shop_settlement"
  );

# ---------------------------------------------------------------------
# ⑧ 本地点自有预订与团购
# ---------------------------------------------------------------------
def keep_booking:
  IN(
    "scenic_ticket",               # 本景点门票
    "movieBookingShelf",           # 本影院影票
    "hotelRooms",                  # 本酒店房型
    "ktvBookingShelf",             # 本店包间
    "venueBookingShelfModule",     # 本店场地
    "reserveShelf",                # 本店预订
    "DinnerBottomBar",             # 本店订座底部条
    "poiDetailAppointmentRegister",# 到店预约登记
    "commonGoodsShelf"             # 团购商品货架
  );

# 汇总：命中任一组即视为本地点内容
def keep_module:
  keep_skeleton or keep_ugc or keep_intro or keep_poi_data
  or keep_service or keep_guide or keep_compliance or keep_booking;

# 引用值判据：字符串必须命中保留清单
def keep_ref:
  (type == "string") and keep_module;

# 安全取子路径：任一层不是对象即返回 null
def at($keys):
  reduce $keys[] as $k (.; if type == "object" then .[$k] else null end);

# 名字引用数组：仅过滤字符串元素，非字符串元素原样保留
def filter_refs:
  if type == "array"
  then map(select((type != "string") or keep_module))
  else . end;

# 锚点项：目标至少命中一个保留模块
def anchor_item_kept:
  (type == "object")
  and ((.anchor | type) == "array")
  and any(.anchor[]; keep_ref);

# 上滑面板文案：目标至少命中一个保留模块
def panel_item_kept:
  if (type == "object") and ((.modulesMap | type) == "array")
  then any(.modulesMap[]; keep_ref)
  else true end;

# =====================================================================
# 主流程：对整条响应体做白名单裁剪
# =====================================================================
def trim_detail:
  if (type == "object") and ((.data | type) == "object") then

    # ① regions：全部区域按白名单过滤，保留原相对顺序与区域键
    (if (.data.regions | type) == "object" then
       .data.regions |= with_entries(.value |= filter_refs)
     else . end)

    # ② modules：仅保留白名单内的模块
    | (if (.data.modules | type) == "object" then
         .data.modules |= with_entries(select(.key | keep_module))
       else . end)

    # ③ meta.half_hidden_modules：与主清单同步裁剪
    | (if (at(["data", "meta", "half_hidden_modules"]) | type) == "array" then
         .data.meta.half_hidden_modules |= filter_refs
       else . end)

    # ④ meta.vo_meta_info.couponRefreshModules：清空优惠券二次刷新列表
    | (if (at(["data", "meta", "vo_meta_info", "couponRefreshModules"]) | type) == "array" then
         .data.meta.vo_meta_info.couponRefreshModules = []
       else . end)

    # ⑤ baseInfo.data.user：移除用户个人位置/家/公司信息
    | (if (at(["data", "modules", "baseInfo", "data", "user"]) | type) == "object" then
         .data.modules.baseInfo.data.user |= del(.userLocRgeo, .homeInfo, .companyInfo)
       else . end)

    # ⑥ poiMapModule：清除地图主点位的品牌营销纹理与 logo
    | (if (at(["data", "modules", "poiMapModule", "data", "map", "main_point"]) | type) == "object" then
         .data.modules.poiMapModule.data.map.main_point |= (
           del(.dynamic_texture)
           | .card_id = "normal_lottie"
           | .logo = ""
         )
       else . end)

    # ⑦ anchor.data.items：移除目标已不在白名单内的锚点
    | (if (at(["data", "modules", "anchor", "data", "items"]) | type) == "array" then
         .data.modules.anchor.data.items |= map(select(anchor_item_kept))
       else . end)

    # ⑧ 上滑面板文案：移除指向未保留模块的引导
    | (if (at(["data", "modules", "poiDetailCommonConfig", "data",
               "swipeUpPanelConfig", "swipeUpPanelTextList"]) | type) == "array" then
         .data.modules.poiDetailCommonConfig.data.swipeUpPanelConfig
           .swipeUpPanelTextList |= map(select(panel_item_kept))
       else . end)

  else . end;

trim_detail