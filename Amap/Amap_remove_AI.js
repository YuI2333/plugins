
// 高德地图：过滤 AI 推荐，保留常去地点
// 根据实际 home_qs SSE 响应结构过滤

(() => {
    const raw = $response?.body;
    if (!raw) return $done({});

    try {
        // 保留 SSE 原始分隔符，避免改变事件格式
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

            const dataLines = event
                .split(/\r?\n/)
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
            const nestedData = componentData?.data;

            const types = [
                componentData?.sub_type,
                nestedData?.sub_type
            ];

            // 过滤 AI 思考过程及 AI 推荐信息流
            const shouldRemove = types.some(type =>
                type === "think" ||
                type === "double_feed" ||
                type === "content_center_feed"
            );

            if (shouldRemove) {
                removed++;
                continue;
            }

            // local_card 等正常内容原样保留
            output += event + separator;
        }

        console.log(`高德 AI 推荐过滤：移除 ${removed} 个事件`);

        $done({ body: output });

    } catch (e) {
        console.log(`高德 AI 过滤异常：${e}`);
        $done({});
    }
})();
