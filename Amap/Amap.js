
(() => {
    const raw = $response?.body;
    if (!raw) return $done({});

    const url = $request?.url || "";

    try {
        // ========================================
        // 1. 普通主页信息流及分类导航过滤
        // ========================================
        if (url.includes("/ws/info_bff/contentFeed")) {
            const obj = JSON.parse(raw);
            const data = obj.data;

            if (data?.modules) {
                delete data.modules.waterfall;
                delete data.modules.header;
            }

            if (data?.regions) {
                delete data.regions.waterfall;
                delete data.regions.header;

                // 兼容 regions.content 数组结构
                if (Array.isArray(data.regions.content)) {
                    data.regions.content =
                        data.regions.content.filter(
                            name =>
                                name !== "waterfall" &&
                                name !== "header"
                        );
                }
            }

            console.log("高德主页：普通信息流过滤完成");

            return $done({
                body: JSON.stringify(obj)
            });
        }

        // ========================================
        // 2. AI 首页推荐 SSE 过滤
        // ========================================
        if (url.includes("/v1/ai_rec/home_qs")) {
            const parts = raw.split(/(\r?\n\r?\n)/);

            let output = "";

            let thinkCleared = 0;
            let feedCleared = 0;
            let tabRemoved = 0;
            let destinationRemoved = 0;

            for (let i = 0; i < parts.length; i += 2) {
                let event = parts[i] || "";
                const separator = parts[i + 1] || "";

                if (!event.trim()) {
                    output += event + separator;
                    continue;
                }

                const lines = event.split(/\r?\n/);
                const dataIndexes = [];

                lines.forEach((line, index) => {
                    if (line.startsWith("data:")) {
                        dataIndexes.push(index);
                    }
                });

                if (!dataIndexes.length) {
                    output += event + separator;
                    continue;
                }

                try {
                    const jsonText = dataIndexes
                        .map(index => lines[index].slice(5).trim())
                        .join("\n");

                    const obj = JSON.parse(jsonText);

                    const cd = obj.component?.data;

                    if (!cd || typeof cd !== "object") {
                        output += event + separator;
                        continue;
                    }

                    // =================================
                    // 3. 识别不同层级的 subtype
                    // =================================
                    const subtype =
                        cd.sub_type ||
                        cd.data?.sub_type ||
                        cd.data?.data?.sub_type;

                    // =================================
                    // 4. 删除指定推荐地点卡片
                    // 保留原有 schema 兼容逻辑
                    // =================================
                    const modules = cd.data?.modules;

                    const aiCard =
                        modules?.AiCardContainer_0;

                    const schemaId =
                        aiCard?.data?.meta?.dy_schema_id;

                    if (
                        schemaId ===
                            "VO_3TG6YIWC_CARD_SHDHIDHR_V1" ||
                        schemaId ===
                            "VO_KHYZDF9G_CARD_OC67DFOU_V1"
                    ) {
                        delete modules.AiCardContainer_0;

                        const regions = cd.data?.regions;

                        if (Array.isArray(regions?.content)) {
                            regions.content =
                                regions.content.filter(
                                    name =>
                                        name !== "AiCardContainer_0"
                                );
                        }

                        destinationRemoved++;
                    }

                    // =================================
                    // 5. 清空 AI 思考内容
                    // 修正原脚本的数据层级
                    // =================================
                    if (subtype === "think") {
                        let thinkData = null;

                        if (cd.data?.sub_type === "think") {
                            thinkData = cd.data;
                        } else if (
                            cd.data?.data?.sub_type === "think"
                        ) {
                            thinkData = cd.data.data;
                        }

                        if (thinkData) {
                            thinkData.title = "";
                            thinkData.content = "";

                            thinkCleared++;
                        }
                    }

                    // =================================
                    // 6. 删除 AI 推荐信息流
                    // 根据实际 card_id 精确识别
                    // =================================
                    if (
                        subtype === "double_feed" ||
                        subtype === "content_center_feed"
                    ) {
                        // 实际抓包结构：
                        // component.data.data.modules
                        const payload = cd.data;

                        const feedModules =
                            payload?.modules ||
                            payload?.data?.modules;

                        const removedKeys = [];

                        if (
                            feedModules &&
                            typeof feedModules === "object"
                        ) {
                            for (
                                const [key, module]
                                of Object.entries(feedModules)
                            ) {
                                const cardId =
                                    module?.card_id ||
                                    module?.data?.card_id;

                                if (
                                    cardId === "WaterfallContainer"
                                ) {
                                    delete feedModules[key];
                                    removedKeys.push(key);
                                }
                            }
                        }

                        // =================================
                        // 7. 同步清理信息流区域引用
                        // 避免留下空白容器
                        // =================================
                        const regions = payload?.regions;

                        if (Array.isArray(regions?.content)) {
                            const oldLength =
                                regions.content.length;

                            regions.content =
                                regions.content.filter(name => {
                                    // 删除已经移除的信息流模块引用
                                    if (removedKeys.includes(name)) {
                                        return false;
                                    }

                                    // 兼容底部信息流分类导航
                                    if (name === "FeedTab") {
                                        return false;
                                    }

                                    return true;
                                });

                            if (
                                regions.content.length < oldLength
                            ) {
                                tabRemoved +=
                                    oldLength -
                                    regions.content.length -
                                    removedKeys.length;
                            }
                        }

                        feedCleared += removedKeys.length;
                    }

                    // =================================
                    // 8. 写回 SSE JSON
                    // =================================
                    const newData = JSON.stringify(obj);

                    lines[dataIndexes[0]] =
                        "data: " + newData;

                    for (
                        let j = 1;
                        j < dataIndexes.length;
                        j++
                    ) {
                        lines[dataIndexes[j]] = "";
                    }

                    event = lines.filter(Boolean).join("\n");

                } catch (e) {
                    // 单个事件解析失败时保留原始内容
                    console.log(
                        `高德 SSE 单事件处理异常：${e}`
                    );
                }

                output += event + separator;
            }

            // ========================================
            // 9. 过滤日志
            // ========================================
            console.log(
                `高德AI过滤：think=${thinkCleared}, ` +
                `feed=${feedCleared}, ` +
                `分类导航=${tabRemoved}, ` +
                `地点推荐=${destinationRemoved}`
            );

            return $done({
                body: output
            });
        }

        // ========================================
        // 10. 其他接口不修改
        // ========================================
        $done({});

    } catch (e) {
        console.log(`高德响应处理异常：${e}`);
        $done({});
    }
})();
