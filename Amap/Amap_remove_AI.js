
(() => {
    const raw = $response?.body;
    if (!raw) return $done({});

    const url = $request?.url || "";

    try {
        // ========================================
        // 1. 移除主页图文视频及分类导航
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
            }

            console.log("高德主页：已移除信息流及分类导航");

            return $done({
                body: JSON.stringify(obj)
            });
        }

        // ========================================
        // 2. 过滤 AI 首页推荐 SSE
        // ========================================
        if (url.includes("/v1/ai_rec/home_qs")) {
            const parts = raw.split(/(\r?\n\r?\n)/);
            let output = "";
            let thinkCleared = 0;
            let feedCleared = 0;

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

                    // 识别不同层级的事件类型
                    const subtype =
                        cd?.data?.data?.sub_type ||
                        cd?.data?.sub_type ||
                        cd?.sub_type;

                    // --------------------------------
                    // 清空 AI 思考内容
                    // 实际 title/content 位于 cd.data
                    // --------------------------------
                    if (subtype === "think") {
                        const thinkData = cd?.data;

                        if (thinkData) {
                            thinkData.title = "";
                            thinkData.content = "";
                        }

                        thinkCleared++;
                    }

                    // --------------------------------
                    // 清空 AI 推荐信息流
                    // 保留 SSE 事件外壳
                    // --------------------------------
                    if (
                        subtype === "double_feed" ||
                        subtype === "content_center_feed"
                    ) {
                        const modules =
                            cd?.data?.data?.modules ||
                            cd?.data?.modules;

                        if (modules && typeof modules === "object") {
                            for (const module of Object.values(modules)) {
                                if (Array.isArray(module?.data?.list)) {
                                    module.data.list = [];
                                }
                            }
                        }

                        if (subtype === "double_feed") {
                            const payload = cd?.data?.data;

                            if (payload) {
                                payload.title = "";
                                payload.content = "";
                            }
                        }

                        feedCleared++;
                    }

                    // --------------------------------
                    // 重新写入 SSE JSON
                    // --------------------------------
                    const newData = JSON.stringify(obj);

                    lines[dataIndexes[0]] = "data: " + newData;

                    for (let j = 1; j < dataIndexes.length; j++) {
                        lines[dataIndexes[j]] = "";
                    }

                    event = lines.filter(Boolean).join("\n");

                } catch (e) {
                    // 单个事件解析失败，原样保留
                }

                output += event + separator;
            }

            console.log(
                `高德 AI 过滤：think=${thinkCleared}, feed=${feedCleared}`
            );

            return $done({ body: output });
        }

        // 其他接口不修改
        $done({});

    } catch (e) {
        console.log(`高德过滤异常：${e}`);
        $done({});
    }
})();
