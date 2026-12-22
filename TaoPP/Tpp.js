#!name = 淘票票
#!desc = 淘票票App与支付宝小程序净化
#!icon = https://raw.githubusercontent.com/YuI2333/plugins/refs/heads/main/TaoPP/TaoPP.PNG
#!date = 2026-12-22 21:48:00

[Rewrite]
# ==================== 淘票票 App ====================
# 拦截首页弹窗、开屏预加载、独立/影片广告、领券提醒、想看抽奖动效与角标红点接口
request if ${url} ~= /^https:\/\/acs\.m\.taobao\.com\/gw\/mtop\.(?:film\.(?:life\.popup\.get|(?:mtop)?independentadvertiseapi\.query(?:preload)?advertise|mtopitemadvertiseapi\.queryadvertise|mtopcyclediscountapi\.getcouponnotify|mtopmindapi\.loadwantshowlotteryanimationurl)|damai\.wireless\.tpp\.badge\.query)\//i then reject_dict(200)

# 首页配置：移除悬浮广告、搜索填充词、顶部下拉二楼广告（明星见面会），精简顶部推广 Tab 及背景色
response if ${url} ~= /^https:\/\/acs\.m\.taobao\.com\/gw\/mtop\.film\.mtopintegrationapi\.homeconfig\//i then response.json.jq("if (.data.returnValue? | type == \"object\") then .data.returnValue |= (del(.floatingBanner, .searchShadeList, .secondFloorBanner, .secondFloorUrl) | if (.topTab? | type == \"array\") then .topTab |= map(select(.activeImage | not) | del(.backgroundColor)) else . end) else . end")

# 首页楼层：移除轮播图、氛围占位、为你推荐、高能推荐、底部爱艺之城；仅针对首页卡片清理缩略图动图与角标/特惠/折扣，清空顶部分类气泡角标与动画
response if ${url} ~= /^https:\/\/acs\.m\.taobao\.com\/gw\/mtop\.film\.life\.aristotle\.get\//i then response.json.jq("def clean_data: del(.trailerList, .verticalDynamicCoverUrl, .webpCoverUrl, .flashCoupon, .promoInfo, .marketTag, .marketType) | if has(\"hasCoupon\") then .hasCoupon = \"false\" else . end | if has(\"hasLottery\") then .hasLottery = \"0\" else . end | if has(\"showLottery\") then .showLottery = \"0\" else . end | if has(\"spmHasFlashCoupon\") then .spmHasFlashCoupon = \"0\" else . end | if has(\"buyOneGetTwo\") then .buyOneGetTwo = \"0\" else . end; def filter_nodes: map(if (.data.componentId? | type == \"string\") and (.data.componentId | (contains(\"tpp_banner\") or . == \"tpp_guess_like\" or . == \"tpp_home_atmosphere\" or . == \"tpp_home_rec_now_show\" or . == \"tpp_home_art_show\")) then empty else (if .type == \"5109\" and (.data | type == \"object\") then .data |= ((if has(\"subTitle\") then .subTitle = \"\" else . end) | (if has(\"lottie\") then .lottie = \"\" else . end)) elif .level == \"3\" and (.type == \"5026\" or .type == \"5008\" or .type == \"5010\" or .type == \"5012\" or .type == \"5013\") and (.data | type == \"object\") then .data |= clean_data else . end) | if (.nodes | type == \"array\") and (.nodes | length > 0) then (.nodes |= filter_nodes) | if (.nodes | length == 0) then empty else . end else . end end); if (.data.nodes? | type == \"array\") then .data.nodes |= filter_nodes else . end")

# ==================== 淘票票支付宝小程序（非微信小程序） ====================
# 拦截我的页积分抵现等营销弹窗
request if ${url} ~= /^https?:\/\/ilce\.alicdn\.com\/minolta\/.*ad_mgr/i then reject_dict(200)

# 强制 MTOP 电影接口使用 gzip 响应，避免 zstd/br 导致脚本无法解析
request if ${url} ~= /^https?:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.film\./i then request.header.set("Accept-Encoding", "gzip") | request.header.del(["available-dictionary", "x-zstd"])

# ==================== 通用 H5 页面 ====================
# 防止电影详情页与灯塔专业版 H5 命中 304 缓存导致跳过注入
request if ${url} ~= /^https?:\/\/(?:m\.taopiaopiao\.com\/movies\/detail\.html\vert{}piaofang\.taopiaopiao\.com\/app\/.*\.html)(?:\?\vert{}$)/i then request.header.del(["If-None-Match", "If-Modified-Since"])

[Script]
# ==================== 淘票票支付宝小程序（非微信小程序） ====================
# 首页、影院、热映/待映与详情页节点净化
http-response ^https?:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.film\.life\.aristotle\.get\/\d+\.\d+\?.*(?:alipay_life_home|alipay_life_cinema_tab|alipay_local_life_feed|alipay_life_now_show_tab|alipay_life_soon_show_tab|tpp_show_detail) script-path = https://raw.githubusercontent.com/YuI2333/plugins/refs/heads/main/TaoPP/Tpp.js, requires-body = true, timeout = 10, tag = 淘票票支付宝小程序-首页影院及详情页净化

# 我的页菜单精简
http-response ^https?:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.film\.mtopindependentadvertiseapi\.querycmsadvertise\/\d+\.\d+\?.*local_mine_service script-path = https://raw.githubusercontent.com/YuI2333/plugins/refs/heads/main/TaoPP/Tpp.js, requires-body = true, timeout = 10, tag = 淘票票支付宝小程序-我的页菜单精简

# 选影院、排期、选座、我的页资料与营销接口净化
http-response ^https?:\/\/guide-acs\.m\.taobao\.com\/gw\/mtop\.film\.(?:mtopcinemaapi\.getcinemalistinpage|mtopscheduleapi\.(?:getnewcinemaschedules|getcinemasales)|mtopseatapi\.getscheduleseat|mtopuserapi\.getminiuserprofile|life\.popup\.get|mtophomefloatapi\.getcouponnotify|mtopinteractionapi\.querytinyredpacket(?:nologin)?|mtopcyclediscountapi\.getcouponnotify|mtopitemadvertiseapi\.queryadvertise)\/\d+\.\d+\? script-path = https://raw.githubusercontent.com/YuI2333/plugins/refs/heads/main/TaoPP/Tpp.js, requires-body = true, timeout = 10, tag = 淘票票支付宝小程序-排期选座我的页与营销接口净化

# ==================== 通用 H5 页面 ====================
# 电影详情页与灯塔专业版样式净化
http-response ^https?:\/\/(?:m\.taopiaopiao\.com\/movies\/detail\.html|piaofang\.taopiaopiao\.com\/app\/.*\.html)(?:\?.*)?$ script-path = https://raw.githubusercontent.com/YuI2333/plugins/refs/heads/main/TaoPP/Tpp.js, requires-body = true, timeout = 10, tag = 淘票票H5-详情页与灯塔专业版样式净化

[MitM]
# 淘票票 App：acs.m.taobao.com
# 支付宝小程序：ilce.alicdn.com, guide-acs.m.taobao.com
# 通用 H5 页面：m.taopiaopiao.com, piaofang.taopiaopiao.com
hostname = acs.m.taobao.com, ilce.alicdn.com, guide-acs.m.taobao.com, m.taopiaopiao.com, piaofang.taopiaopiao.com