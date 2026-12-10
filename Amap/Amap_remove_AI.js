
 // 高德地图：过滤首页 AI 推荐及地点推荐
(() => {
    const raw = $response?.body;
    if (!raw) return $done({});

    try {
        const parts = raw.split(/(\r?\n\r?\n)/);
        let output = "";
        let removed = 0;

        for (let i = 0; i < parts.length; i += 2) {
            const event = parts[i] || "";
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

            let obj;
            try {
                obj = JSON.parse(dataLines.join("\n"));
            } catch {
                output += event + separator;
                continue;
            }

            const componentData = obj.component?.data;
            const subtype =
                componentData?.data?.sub_type ||
                componentData?.sub_type;

            const modules = componentData?.data?.data?.modules ||
                            componentData?.data?.modules;

            const cardId = modules?.AiCardContainer_0?.card_id;

            // 过滤 AI 分析、推荐信息流及主页地点推荐卡片
            if (
                subtype === "think" ||
                subtype === "double_feed" ||
                subtype === "content_center_feed" ||
                cardId === "NestCard"
            ) {
                removed++;
                continue;
            }

            output += event + separator;
        }

        console.log(`高德首页 AI 过滤：移除 ${removed} 个事件`);
        $done({ body: output });

    } catch (e) {
        console.log(`高德 AI 过滤异常：${e}`);
        $done({});
    }
})();
