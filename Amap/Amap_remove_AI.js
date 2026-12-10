
// 高德地图：过滤 AI 推荐卡片
// 保留常去地点、备注名称及 SSE 结束事件

(() => {
    const raw = $response?.body;
    if (!raw) return $done({});

    try {
        // 保留 SSE 事件之间原有的换行分隔符
        const parts = raw.split(/(\r?\n\r?\n)/);
        let output = "";
        let removedDoubleFeed = 0;
        let removedContentFeed = 0;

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

            const subtype = obj.component?.data?.sub_type;

            // 删除真正承载 AI 推荐卡片的事件
            if (subtype === "double_feed") {
                removedDoubleFeed++;
                continue;
            }

            if (subtype === "content_center_feed") {
                removedContentFeed++;
                continue;
            }

            // local_card、常去地点、备注及结束事件全部保留
            output += event + separator;
        }

        console.log(
            `高德 AI 过滤：double_feed=${removedDoubleFeed}, content_center_feed=${removedContentFeed}`
        );

        $done({ body: output });

    } catch (e) {
        console.log(`高德 AI 过滤异常：${e}`);
        $done({});
    }
})();
