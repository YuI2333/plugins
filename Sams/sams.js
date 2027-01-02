// 更新日期：2027-01-02 18:01:00
if (typeof $response === "undefined" || !$response.body) {
    $done({});
} else {
    const url = ($request && $request.url) ? $request.url : "";
    let modified = false;
    let stripLineSep = false;

    const cleanBannerInfo = (target) => {
        if (!target || !target.bannerInfo) return;
        delete target.bannerInfo.deliveryDelayTipsNewList;
        delete target.bannerInfo.deliveryDelayTips;
        if (Object.keys(target.bannerInfo).length === 0) {
            target.bannerInfo = null;
        }
    };

    const cleanAdItems = (list) => {
        if (!Array.isArray(list)) return list;
        const filtered = list.filter(item => {
            const title = item.title || "";
            const titleEn = item.titleEn || "";
            return !(title.includes("商业化") || titleEn.includes("商业化") || title.includes("广告"));
        });
        filtered.forEach(item => {
            if (item.boomInterval) item.boomInterval = 99999;
        });
        return filtered;
    };

    try {
        const obj = JSON.parse($response.body);
        const data = obj?.data;

        // ==================== 首页 ====================
        if (url.includes("/decoration/portal/show/homePageRecommendByLocation")) {
            if (Array.isArray(data?.pageModuleVOList)) {
                const allowList = new Set([
                    "storeTopModule",
                    "sliderModule",
                    "imageTextNavigationModule",
                    "tofuCubeModule",
                    "blankModule"
                ]);
                let tofuCount = 0;
                const newList = [];

                for (const module of data.pageModuleVOList) {
                    if (module.moduleSign === "imageAdsModule") {
                        const title = module.title || "";
                        const assocName = module.moduleContent?.associationName || "";
                        const advName = module.pageModuleAdvertiserName || "";

                        if (title.includes("分隔") || assocName.includes("分隔")) {
                            newList.push(module);
                            continue;
                        }
                        if (
                            title.includes("顶通") ||
                            title.includes("横幅") ||
                            advName.includes("顶通") ||
                            title.toLowerCase().includes("gif")
                        ) {
                            if (module.renderContent?.originalItemList) {
                                module.renderContent.originalItemList = cleanAdItems(module.renderContent.originalItemList);
                            }
                            if (module.renderContent?.originalItemList?.length > 0) {
                                newList.push(module);
                            }
                        }
                        continue;
                    }

                    if (!allowList.has(module.moduleSign)) continue;

                    if (module.moduleSign === "tofuCubeModule") {
                        if (++tofuCount > 2) continue;
                        module.renderContent?.tofuCubeData?.forEach(tofu => {
                            delete tofu.labelImg;
                            delete tofu.labelImgEn;
                            tofu.label = "";
                            tofu.labelEn = "";
                        });
                    } else if (module.moduleSign === "imageTextNavigationModule") {
                        module.renderContent?.originalItemList?.forEach(item => {
                            delete item.atmosLogoText;
                            item.showAtmosphereLogo = false;
                            item.atmosLogoShow = "0";
                        });
                    } else if (module.moduleSign === "sliderModule") {
                        if (module.bizStyle) module.bizStyle.transitionDelay = 99999;
                        if (module.renderContent?.originalItemList) {
                            module.renderContent.originalItemList = cleanAdItems(module.renderContent.originalItemList);
                        }
                    }

                    newList.push(module);
                }

                data.pageModuleVOList = newList;
                modified = true;
            }
        } else if (url.includes("/decoration/portal/show/getPageData")) {
            if (Array.isArray(data?.pageModuleVOList)) {
                data.pageModuleVOList.forEach(module => {
                    module?.renderContent?.originalItemList?.forEach(item => {
                        if (item.showAtmosphereLogo !== undefined) item.showAtmosphereLogo = false;
                        if (item.atmosLogoShow !== undefined) item.atmosLogoShow = "0";
                        if (item.atmosLogoText !== undefined) item.atmosLogoText = "";
                        if (item.atmosLogoTextEn !== undefined) item.atmosLogoTextEn = "";
                    });
                });
                modified = true;
            }

        // ==================== 分类 ====================
        } else if (url.includes("/goods-portal/grouping/queryNavigation")) {
            if (Array.isArray(data?.dataList)) {
                const cleanNode = (node) => {
                    if (!node) return;
                    if (node.iconMsg !== undefined) delete node.iconMsg;
                    if (Array.isArray(node.children)) node.children.forEach(cleanNode);
                };
                data.dataList.forEach(cleanNode);
                modified = true;
            }

        // ==================== 搜索 ====================
        } else if (url.includes("/goods-portal/spu/searchRecommendByKeyword")) {
            if (data) {
                if (Array.isArray(data.dataList)) data.dataList = [];
                if (Array.isArray(data.searchFilterList)) data.searchFilterList = [];
                if (Array.isArray(data.cardFilterList)) data.cardFilterList = [];
                if (Object.prototype.hasOwnProperty.call(data, "totalCount")) data.totalCount = 0;
                if (Object.prototype.hasOwnProperty.call(data, "pageSize")) data.pageSize = 0;
                if (Object.prototype.hasOwnProperty.call(data, "hasNextPage")) data.hasNextPage = false;
                if (Object.prototype.hasOwnProperty.call(data, "isNextPage")) data.isNextPage = false;
                modified = true;
            }
        } else if (/\/goods-portal\/spu\/search(\?|$)/.test(url)) {
            const kwResp = data?.trySearchKeywordResponse;
            if (kwResp && Array.isArray(kwResp.dataList) && kwResp.dataList.length > 0) {
                kwResp.dataList = [];
                kwResp.totalCount = 0;
                modified = true;
                stripLineSep = true;
            }

        // ==================== 购物车 ====================
        } else if (url.includes("/trade/cart/getUserCart")) {
            if (data) {
                if (data.bannerInfo) {
                    data.bannerInfo.deliveryDelayTipsNewList = [];
                    data.bannerInfo.deliveryDelayTips = "";
                }
                if (Array.isArray(data.floorInfoList)) {
                    const deliveryRe = /(全城配|最快1小时|精准小时达)/;
                    const goodsListKeys = [
                        "normalGoodsList",
                        "promotionFloorGoodsList",
                        "shortageStockGoodsList",
                        "outOfStockGoodsList",
                        "allOutOfStockGoodsList"
                    ];

                    for (const floor of data.floorInfoList) {
                        if (!floor) continue;
                        if (floor.floorDeliveryNewDesc && deliveryRe.test(floor.floorDeliveryNewDesc)) floor.floorDeliveryNewDesc = "";
                        if (floor.floorDeliveryDesc && deliveryRe.test(floor.floorDeliveryDesc)) floor.floorDeliveryDesc = "";
                        if (floor.floorDeliveryDescTwo?.includes("全城配")) floor.floorDeliveryDescTwo = "";
                        if (floor.floorDeliveryDescThree?.includes("配送时段随心选")) floor.floorDeliveryDescThree = "";
                        if (floor.freightNewDesc?.includes("收货地址变动")) floor.freightNewDesc = null;

                        for (const key of goodsListKeys) {
                            const list = floor[key];
                            if (!Array.isArray(list)) continue;
                            for (const item of list) {
                                if (!item) continue;
                                item.warranty = false;
                                item.warrantyItemLIst = [];
                                item.warrantyExtensionList = null;
                                if (Array.isArray(item.tagInfo)) {
                                    item.tagInfo = item.tagInfo.filter(
                                        tag => !(tag && (tag.reduce === true || /(不支持7天无理由|比加入时降)/.test(tag.title || "")))
                                    );
                                }
                            }
                        }
                    }
                }
                modified = true;
            }

        // ==================== 订单 ====================
        } else if (url.includes("/trade/settlement/getSettleInfo")) {
            if (data) {
                if (data.buyToGoInfo) delete data.buyToGoInfo;
                cleanBannerInfo(data);
                modified = true;
            }
        } else if (url.includes("/trade/order/queryOrderLists")) {
            if (Array.isArray(data?.orderGroupDataList)) {
                for (const group of data.orderGroupDataList) {
                    if (Array.isArray(group?.orders)) {
                        group.orders.forEach(cleanBannerInfo);
                    }
                }
                modified = true;
            }
        } else if (url.includes("/trade/order/queryOrderDetail")) {
            if (data?.bannerInfo) {
                cleanBannerInfo(data);
                modified = true;
            }
        } else if (url.includes("/delivery/portal/weather/getWeather")) {
            if (data) {
                [
                    "weather",
                    "weatherEum",
                    "temperature",
                    "windpower",
                    "winddirection",
                    "humidity",
                    "shippedWeatherTips",
                    "unshippedWeatherTips"
                ].forEach(k => delete data[k]);
                modified = true;
            }

        // ==================== 我的 ====================
        } else if (url.includes("/channel/portal/AdgroupData/queryAdgroup")) {
            if (data) {
                if (Array.isArray(data)) {
                    obj.data = [];
                } else if (typeof data === "object") {
                    for (const key in data) {
                        if (Array.isArray(data[key])) {
                            data[key] = [];
                        } else if (typeof data[key] === "object" && data[key] !== null) {
                            for (const subKey in data[key]) {
                                if (Array.isArray(data[key][subKey])) data[key][subKey] = [];
                            }
                        }
                    }
                }
                modified = true;
            }

        // ==================== 弹窗 ====================
        } else if (url.includes("/configuration/research/getQuestion")) {
            if (data) {
                if (data.questionList) data.questionList = [];
                if (data.crowdList) data.crowdList = [];
                Object.assign(data, {
                    cartSurveyPopupScreen: 0,
                    detailSurveyPopupScreen: 0,
                    searchSurveyPopupScreen: 0,
                    homeSurveyPopupScreen: 0,
                    startTime: "2000-01-01T00:00:00.000+00:00",
                    endTime: "2000-01-01T00:00:00.000+00:00",
                    researchEntranceStyle: 0,
                    researchEntranceOneDay: 0,
                    researchScene: 0,
                    foldTitle: "",
                    researchTitle: "",
                    researchId: ""
                });
                modified = true;
            }
        }

        if (modified) {
            let newBody = JSON.stringify(obj);
            if (stripLineSep) newBody = newBody.replace(/[\u2028\u2029]/g, "");
            $done({ body: newBody });
        } else {
            $done({});
        }
    } catch (e) {
        console.log("山姆综合脚本异常 [" + url + "]: " + e);
        $done({});
    }
}