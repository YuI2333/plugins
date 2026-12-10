
// 高德地图：直接清除 AI 推荐内容
// 保留 SSE 事件结构、常去地点及结束标记

(() => {
    const raw = $response?.body;
    if (!raw) return $done({});

    try {
        const parts = raw.split(/(\r?\n\r?\n)/);
        let output = "";
        let changed = 0;

        for (let i = 0; i < parts.length; i += 2) {
            let event = parts[i] || "";
            const separator = parts[i + 1] || "";

            if (!event.trim()) {
                output += event + separator;
                continue;
            }

            const lines = event.split(/\r?\n/);
            const dataLines = lines
                .filter(line => line.startsWith("data:"))
                .map(line => line.slice(5).trim());

            if (!dataLines.length) {
                output += event + separator;
                continue;
            }

            try {
                const obj = JSON.parse(dataLines.join("\n"));
                const componentData = obj.component?.data;
                const subtype = componentData?.sub_type;

                // 只清空 AI 推荐信息流，不删除整个 SSE 事件
                if (subtype === "content_center_feed") {
                    const modules = componentData?.data?.data?.modules;

                    if (modules && typeof modules === "object") {
                        for (const module of Object.values(modules)) {
                            if (Array.isArray(module?.data?.list)) {
                                module.data.list = [];
                                changed++;
                            }
                        }
                    }
                }

                // 保留 local_card、think 及所有结束控制事件
                const json = JSON.stringify(obj);
                let replaced = false;

                event = lines.map(line => {
                    if (line.startsWith("data:")) {
                        if (replaced) return null;
                        replaced = true;
                        return "data: " + json;
                    }
                    return line;
                }).filter(line => line !== null).join("\n");

            } catch {
                // 无法解析的事件原样保留
            }

            output += event + separator;
        }

        console.log(`高德 AI 推荐过滤：清空 ${changed} 个推荐列表`);

        $done({ body: output });

    } catch (e) {
        console.log(`高德 AI 过滤异常：${e}`);
        $done({});
    }
})();
