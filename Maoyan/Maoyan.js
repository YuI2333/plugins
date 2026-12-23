#!name = 猫眼
#!desc = 自用，各种页面净化
#!author = 杏九
#!date = 2026-12-23 11:49:00
#!icon = https://is1-ssl.mzstatic.com/image/thumb/Purple211/v4/ab/4b/ba/ab4bbaed-c38d-7e93-325b-45f092f4eccd/AppIcon-0-0-1x_U007epad-0-1-0-85-220.png/512x512bb.jpg

[Argument]
homeBroadcast = switch, true, false, tag=隐藏首页抢票播报站, desc=隐藏首页顶部金刚位下方的「抢票播报站」卡片
homeDiscountCard = switch, true, false, tag=隐藏首页金刚位爆款周边, desc=隐藏首页顶部金刚位下方的「爆款周边」卡片
homeGoodsFloor = switch, true, false, tag=隐藏首页中部爆款周边楼层, desc=隐藏首页中部「爆款周边」横滑楼层
homeSightsFloor = switch, false, true, tag=隐藏首页景点门票楼层, desc=隐藏首页中部「景点门票」横滑楼层（默认保留）
homeMustSeeFloor = switch, false, true, tag=隐藏首页必看演出楼层, desc=隐藏首页中部「必看演出 / 密室玩乐」楼层（默认保留）
homeWaterfall = switch, true, false, tag=隐藏首页底部瀑布流, desc=隐藏国内首页底部推荐瀑布流与分类栏（保留香港瀑布流 信息流广告仍屏蔽）
homeNavBadge = switch, true, false, tag=隐藏首页分类按钮角标, desc=隐藏首页顶部分类按钮上的活动角标（如圣诞等）
homePosterClean = switch, true, false, tag=隐藏首页缩略图动画与冗余, desc=隐藏首页影片缩略图的滚动红包文字、动态海报及特惠标签
showFeatured = switch, true, false, tag=隐藏演出页精选专区, desc=隐藏演出页底部的「精选专区」双列瀑布流、品牌卡、榜单卡与限时团购卡
mineWaterfall = switch, true, false, tag=隐藏我的页底部瀑布流, desc=隐藏我的页底部的推荐瀑布流（关闭恢复 广告卡仍屏蔽）
searchHotWords = switch, true, false, tag=隐藏搜索框热词, desc=隐藏搜索框预设热词与大家都在搜
searchRanking = switch, true, false, tag=隐藏搜索页热搜榜单, desc=隐藏搜索页同城/全国猫眼热搜榜
searchBoardSights = switch, true, false, tag=隐藏搜索页景点玩乐榜, desc=隐藏搜索页热门景点与休闲玩乐推荐榜
searchResultVideo = switch, true, false, tag=隐藏搜索结果视频区块, desc=隐藏搜索结果「全部」中的视频列表及「视频」分类标签
searchResultNews = switch, true, false, tag=隐藏搜索结果资讯区块, desc=隐藏搜索结果「全部」中的资讯列表及「资讯」分类标签
searchExtraTabs = switch, true, false, tag=隐藏搜索页非核心标签, desc=隐藏搜索页「景点门票」「休闲玩乐」标签及对应综合结果
movieHotTopic = switch, true, false, tag=隐藏电影详情页热议话题, desc=隐藏电影详情页中的「热议话题」模块
movieRelatedNews = switch, true, false, tag=隐藏电影详情页相关快讯, desc=隐藏电影详情页底部的「相关快讯」模块
movieRelatedMovies = switch, true, false, tag=隐藏喜欢这部电影的人也喜欢, desc=隐藏电影详情页底部的「喜欢这部电影的人也喜欢 / 相关影片」模块
moviePosterAnim = switch, true, false, tag=隐藏电影详情页封面动画, desc=隐藏电影详情页顶部的动态封面海报
moviePublicity = switch, true, false, tag=隐藏电影详情页周边与横幅, desc=隐藏电影详情页中的「爆款周边 / 特惠购票」及下方横幅
movieCommentBadge = switch, true, false, tag=隐藏评论区用户徽章, desc=隐藏电影评论及影评区用户 ID 旁的各类徽章与标签
movieBonusClean = switch, true, false, tag=隐藏购票按钮红包与顶部横幅, desc=隐藏详情页底部购票按钮左侧头像、红包及提示文字，以及购票页顶部红包横幅
movieExtraClean = switch, true, false, tag=隐藏详情页云包场与想看记录, desc=隐藏电影详情页右上角「云包场」按钮与实时想看滚动头像记录
cinemaShowdayBadge = switch, true, false, tag=隐藏购票页日期旁徽章, desc=隐藏购票页日期栏旁的重装影城、超全周边等徽章
cinemaFilterClean = switch, true, false, tag=隐藏筛选菜单优惠与权益, desc=隐藏购票页筛选菜单内的「优惠活动」与「权益服务」分类
cinemaClean = switch, true, false, tag=隐藏影院无用标签与优惠, desc=仅保留退、改签与影厅类型标签，清除小吃、影城卡、券包及优惠促销文字

[Rule]
DOMAIN, ad.maoyan.com, REJECT
DOMAIN, ad.meituan.com, REJECT
DOMAIN, shark-mt.meituan.com, REJECT
DOMAIN, shark-dp.meituan.com, REJECT
DOMAIN, shark-default.meituan.com, REJECT
DOMAIN, shark-ps.meituan.com, REJECT
DOMAIN, shark.dianping.com, REJECT
DOMAIN, shark-wm.sankuai.com, REJECT
DOMAIN, httpdns.meituan.com, REJECT
DOMAIN, httpdnsvip.meituan.com, REJECT
IP-CIDR, 101.50.8.64/32, REJECT, no-resolve
IP-CIDR, 103.63.160.64/32, REJECT, no-resolve
IP-CIDR, 203.76.217.243/32, REJECT, no-resolve
IP-CIDR, 203.76.217.241/32, REJECT, no-resolve
IP-CIDR, 119.29.48.215/32, REJECT, no-resolve
IP-CIDR, 103.37.155.77/32, REJECT, no-resolve
IP-CIDR, 103.63.160.69/32, REJECT, no-resolve
IP-CIDR, 103.202.146.30/32, REJECT, no-resolve
IP-CIDR, 203.76.217.51/32, REJECT, no-resolve
IP-CIDR, 42.193.128.160/32, REJECT, no-resolve
IP-CIDR, 103.37.155.60/32, REJECT, no-resolve
IP-CIDR6, 2405:1480:3000:303b::303b/128, REJECT, no-resolve
IP-CIDR6, 2405:1480:1000:3::1e/128, REJECT, no-resolve
IP-CIDR6, 2405:1480:2000:3::5/128, REJECT, no-resolve

[Rewrite]
^https?:\/\/[^/]+\/api\/multi\/loadbalance reject

[Script]
http-response ^https?:\/\/mapi\.dianping\.com\/mapi\/networktunnel\.bin script-path=https://raw.githubusercontent.com/YuI2333/plugins/refs/heads/main/Maoyan/Maoyan.js, requires-body=true, binary-body-mode=true, timeout=10, tag=猫眼Tunnel降级
http-response ^https?:\/\/portal-portm\.meituan\.com\/horn_ios(\/mergeRequest)?(\?|$) script-path=https://raw.githubusercontent.com/YuI2333/plugins/refs/heads/main/Maoyan/Maoyan.js, requires-body=true, timeout=10, tag=猫眼Shark配置降级
http-response ^https?:\/\/api\.maoyan\.com\/(intelligent\/opening-popup\/query|operation\/(v[23]\/queryAd|reservation\/list)|asset\/integration\/user\/coupon\/queryUserAsset|media\/activity\/ad\/.+|avitrade\/gateway\/(tag\/popus\/cinemapoint|attractions\/homes\/sights|resk\/project\/list)|goods\/queryItemForHomePage|market\/user\/coupon\/couponReceive|mmdb\/support\/entrance\/(notification|boardSights)|sns\/user\/mine\/tip|sns\/common\/feed\/(channel\/(type|v3\/type|v3\/list|list|recommend)|overseas\/list)|mmdb\/core\/(movie\/hotWords(V2)?|hot\/search\/ranking|v1\/imported\/list)|mmdb\/search\/integrated\/(tabs(V2)?|keyword\/(v1\/)?list)|mmdb\/movie\/(v5\/list\/hot|home\/list\/rt\/order\/coming|v1\/list\/wish\/order\/coming)|mmcs\/cinema\/(v\d+\/select\/cinemas|movie\/cinemas|item\/movie\/(showdays|select)))\.json script-path=https://raw.githubusercontent.com/YuI2333/plugins/refs/heads/main/Maoyan/Maoyan.js, requires-body=true, timeout=10, argument={homeBroadcast,homeDiscountCard,homeGoodsFloor,homeSightsFloor,homeMustSeeFloor,homeWaterfall,mineWaterfall,searchHotWords,searchRanking,searchBoardSights,searchResultVideo,searchResultNews,searchExtraTabs,homeNavBadge,homePosterClean,cinemaClean,cinemaShowdayBadge,cinemaFilterClean}, tag=猫眼核心净化
http-response ^https?:\/\/api\.maoyan\.com\/(mmdb\/support\/(hotTopic\/list|movie\/(publicity\/v2\/area|detail\/coupon))|market\/chief\/bonus\/(activity|drawV2)|review\/(topic\/hotList|movie\/wish\/records|v2\/comments(\/movie\/(commentsTopic|tagAndTopic))?)|sns\/(news\/v3\/type\/\d+\/target\/\d+(\/top)?|movie\/\d+\/filmReview\/top)|mmdb\/movie\/(like\/list|v5\/\d+|\d+\/feature\/(v2\/list|related[^\/]*)))\.json script-path=https://raw.githubusercontent.com/YuI2333/plugins/refs/heads/main/Maoyan/Maoyan.js, requires-body=true, timeout=10, argument={movieHotTopic,movieRelatedNews,movieRelatedMovies,moviePosterAnim,moviePublicity,movieCommentBadge,movieBonusClean,movieExtraClean}, tag=猫眼电影详情页净化
http-response ^https?:\/\/config\.maoyan\.com\/api\/(alert\/getUpdates|config\/getOperates)\.json script-path=https://raw.githubusercontent.com/YuI2333/plugins/refs/heads/main/Maoyan/Maoyan.js, requires-body=true, timeout=10, tag=猫眼广告配置净化
http-response ^https?:\/\/yanchu\.maoyan\.com\/(myshow\/ajax\/(ad\/detail|position\/detail|recommend\/(performances|groupPurchase\/list|brand\/query|algoBillBoard\/list)|tx\/yellowStrip\/query)|my\/ianvs\/(categoryChannel\/giantFloor|movie\/mustSeeShows\/v2)) script-path=https://raw.githubusercontent.com/YuI2333/plugins/refs/heads/main/Maoyan/Maoyan.js, requires-body=true, timeout=10, argument={homeMustSeeFloor,showFeatured}, tag=猫眼演出页净化

[MitM]
hostname = api.maoyan.com, config.maoyan.com, yanchu.maoyan.com, ad.maoyan.com, portal-portm.meituan.com, mapi.dianping.com