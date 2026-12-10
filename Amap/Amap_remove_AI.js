
(() => {
    const raw = $response?.body;
    if (!raw) return $done({});

    try {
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
                if (line.startsWith("data:")) dataIndexes.push(index);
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

                // 兼容不同层级的 subtype
                const subtype =
                    cd?.data?.data?.sub_type ||
                    cd?.data?.sub_type ||
                    cd?.sub_type;

                if (subtype === "think") {
                    // 保留事件、序号和结束状态，只清空 AI 思考内容
                    const thinkData = cd?.data?.data;

                    if (thinkData) {
                        thinkData.title = "";
                        thinkData.content = "";
                    }

                    thinkCleared++;
                }

                if (
                    subtype === "double_feed" ||
                    subtype === "content_center_feed"
                ) {
                    // 保留 SSE 事件外壳，清空推荐内容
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

                const newData = JSON.stringify(obj);

                // 保留 SSE 其他字段及事件分隔符
                lines[dataIndexes[0]] = "data: " + newData;
                for (let j = 1; j < dataIndexes.length; j++) {
                    lines[dataIndexes[j]] = "";
                }

                event = lines.filter(Boolean).join("\n");

            } catch (e) {
                // 单个事件解析失败时保留原始内容
            }

            output += event + separator;
        }

        console.log(
            `高德过滤：清空 think=${thinkCleared}, 推荐=${feedCleared}`
        );

        $done({ body: output });

    } catch (e) {
        console.log(`高德响应处理异常：${e}`);
        $done({});
    }
})();
