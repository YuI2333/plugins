// 更新日期：2026-12-22 12:31:00
const body = $response?.body;
if (!body) {
    $done({});
} else {
    try {
        const obj = JSON.parse(body);
        const modules = obj?.data?.pageModuleVOList;

        if (!Array.isArray(modules)) {
            $done({});
        } else {
            const allowList = new Set([
                "storeTopModule",
                "sliderModule",
                "imageTextNavigationModule",
                "tofuCubeModule",
                "blankModule"
            ]);

            const cleanBannerItems = (list) => {
                if (!Array.isArray(list)) return list;
                return list.filter((item) => {
                    const t = item?.title || "";
                    const tEn = item?.titleEn || "";
                    if (t.includes("商业化") || tEn.includes("商业化") || t.includes("广告")) {
                        return false;
                    }
                    if (item?.boomInterval) item.boomInterval = 99999;
                    return true;
                });
            };

            let tofuCount = 0;
            const newList = [];

            for (const mod of modules) {
                if (!mod || typeof mod !== "object") continue;

                if (mod.moduleSign === "imageAdsModule") {
                    const title = mod.title || "";
                    const assocName = mod.moduleContent?.associationName || "";
                    const advName = mod.pageModuleAdvertiserName || "";

                    // 放行透明图片分隔符
                    if (title.includes("分隔") || assocName.includes("分隔")) {
                        newList.push(mod);
                        continue;
                    }

                    // 识别并过滤顶部动态横幅
                    if (
                        title.includes("顶通") ||
                        title.includes("横幅") ||
                        advName.includes("顶通") ||
                        title.toLowerCase().includes("gif")
                    ) {
                        if (Array.isArray(mod.renderContent?.originalItemList)) {
                            mod.renderContent.originalItemList = cleanBannerItems(mod.renderContent.originalItemList);
                            if (mod.renderContent.originalItemList.length > 0) {
                                newList.push(mod);
                            }
                        }
                    }
                    continue;
                }

                if (!allowList.has(mod.moduleSign)) continue;

                if (mod.moduleSign === "tofuCubeModule") {
                    if (++tofuCount > 2) continue;
                    if (Array.isArray(mod.renderContent?.tofuCubeData)) {
                        mod.renderContent.tofuCubeData.forEach((tofu) => {
                            if (!tofu || typeof tofu !== "object") return;
                            delete tofu.labelImg;
                            delete tofu.labelImgEn;
                            tofu.label = "";
                            tofu.labelEn = "";
                        });
                    }
                } else if (mod.moduleSign === "imageTextNavigationModule") {
                    if (Array.isArray(mod.renderContent?.originalItemList)) {
                        mod.renderContent.originalItemList.forEach((item) => {
                            if (!item || typeof item !== "object") return;
                            delete item.atmosLogoText;
                            item.showAtmosphereLogo = false;
                            item.atmosLogoShow = "0";
                        });
                    }
                } else if (mod.moduleSign === "sliderModule") {
                    if (mod.bizStyle) mod.bizStyle.transitionDelay = 99999;
                    if (Array.isArray(mod.renderContent?.originalItemList)) {
                        mod.renderContent.originalItemList = cleanBannerItems(mod.renderContent.originalItemList);
                    }
                }

                newList.push(mod);
            }

            obj.data.pageModuleVOList = newList;
            $done({ body: JSON.stringify(obj) });
        }
    } catch (e) {
        $done({});
    }
}