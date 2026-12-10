
(() => {
    const raw = $response?.body;
    if (!raw) return $done({});

    const url = $request?.url || "";

    try {
        // ========================================
        // 1. 主页信息流：删除图文视频和分类导航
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

                // 同时清理区域列表中的模块引用
                for (const region of Object.values(data.regions)) {
                    if (Array.isArray(region)) {
                        for (let i = region.length - 1; i >= 0; i--) {
                            if (
                                region[i] === "waterfall" ||
                                region[i] === "header"
                            ) {
                                region.splice(i, 1);
                            }
                        }
                    }
                }
            }

            console.log("高德主页：已移除信息流及分类导航");
            return $done({ body: JSON.stringify(obj) });
        }

        // ========================================
        // 2. AI 首页推荐：SSE 响应过滤
        // ========================================
        if (url.includes("/v1/ai_rec/home_qs")) {
            const parts = raw.split(/(\r?\n\r?\n)/);
            let output = "";

            let thinkCleared = 0;
            let feedCleared = 0;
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

                    if (cd) {
                        // --------------------------------
                        // A. 清空 AI 思考内容
                        // --------------------------------
                        const thinkData =
                            cd.data?.sub_type === "think"
                                ? cd.data
                                : cd.data?.data?.sub_type === "think"
                                    ? cd.data.data
                                    : cd.sub_type === "think"
                                        ? cd
                                        : null;

                        if (thinkData) {
                            thinkData.title = "";
                            thinkData.content = "";
                            thinkCleared++;
                        }

                        // --------------------------------
                        // B. 识别真正的「你要去 XXX」推荐卡片
                        // 根据 HAR 中的实际 dy_schema_id
                        // --------------------------------
                        const payload = cd.data?.data;
                        const modules = payload?.modules;

                        const aiCard = modules?.AiCardContainer_0;
                        const cardData = aiCard?.data;
                        const cardMeta = cardData?.meta;

                        const schemaId = cardMeta?.dy_schema_id;

                        if (
                            schemaId ===
                            "VO_3TG6YIWC_CARD_SHDHIDHR_V1"
                        ) {
                            // 删除推荐卡片模块，保留 SSE 事件及序号
                            delete modules.AiCardContainer_0;

                            if (Array.isArray(payload.regions?.content)) {
                                payload.regions.content =
                                    payload.regions.content.filter(
                                        name => name !== "AiCardContainer_0"
                                    );
                            }

                            destinationRemoved++;
                        }

                        // --------------------------------
                        // C. 清空 AI 推荐信息流
                        // --------------------------------
                        const subtype =
                            cd.data?.sub_type ||
                            cd.data?.data?.sub_type ||
                            cd.sub_type;

                        if (
                            subtype === "double_feed" ||
                            subtype === "content_center_feed"
                        ) {
                            const feedModules =
                                cd.data?.data?.modules ||
                                cd.data?.modules;

                            if (
                                feedModules &&
                                typeof feedModules === "object"
                            ) {
                                for (const module of Object.values(feedModules)) {
                                    if (Array.isArray(module?.data?.list)) {
                                        module.data.list = [];
                                    }
                                }
                            }

                            if (subtype === "double_feed") {
                                const feedPayload = cd.data?.data;
                                if (feedPayload) {
                                    feedPayload.title = "";
                                    feedPayload.content = "";
                                }
                            }

                            feedCleared++;
                        }
                    }

                    // --------------------------------
                    // D. 写回修改后的 SSE 数据
                    // --------------------------------
                    const newData = JSON.stringify(obj);

                    lines[dataIndexes[0]] = "data: " + newData;

                    for (let j = 1; j < dataIndexes.length; j++) {
                        lines[dataIndexes[j]] = "";
                    }

                    event = lines.filter(Boolean).join("\n");

                } catch (e) {
                    // 解析失败的事件原样保留
                }

                output += event + separator;
            }

            console.log(
                `高德过滤：think=${thinkCleared}, feed=${feedCleared}, 地点推荐=${destinationRemoved}`
            );

            return $done({ body: output });
        }

        // 其他接口不修改
        $done({});

    } catch (e) {
        console.log(`高德响应过滤异常：${e}`);
        $done({});
    }
})();
