
// 高德地图：过滤 AI 推荐，保留常去地点
// 根据 home_qs SSE 响应结构过滤

(() => {
    const raw = $response?.body;
    if (!raw) return $done({});

    try {
        const events = raw.split(/\r?\n\r?\n/);
        const result = [];
        let removed = 0;

        for (const event of events) {
            if (!event.trim()) {
                result.push(event);
                continue;
            }

            const lines = event.split(/\r?\n/);
            const dataLines = lines
                .filter(line => line.startsWith("data:"))
                .map(line => line.slice(5).trim());

            if (!dataLines.length) {
                result.push(event);
                continue;
            }

            let obj;

            try {
                obj = JSON.parse(dataLines.join("\n"));
            } catch {
                result.push(event);
                continue;
            }

            const componentData = obj.component?.data;
            const nestedData = componentData?.data;

            // AI 思考过程
            const isThink =
                nestedData?.sub_type === "think";

            // AI 推荐信息流卡片
            const isDoubleFeed =
                componentData?.sub_type === "double_feed";

            if (isThink || isDoubleFeed) {
                removed++;
                continue;
            }

            // local_card 常去地点保留
            result.push(event);
        }

        console.log(`高德 AI 推荐过滤：移除 ${removed} 个事件`);

        $done({
            body: result.join("\n\n")
        });

    } catch (e) {
        console.log(`高德 AI 过滤异常：${e}`);
        $done({});
    }
})();
