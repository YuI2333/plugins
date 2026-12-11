// 更新日期：2026-12-11 17:24:00
(() => {
    const raw = $response?.body;
    if (!raw) return $done({});

    const url = $request?.url || "";

    // 白名单：仅放行需要保留的 AI 首页卡片
    const ALLOW_CARD_NAMES = new Set([
        "frequentLocations"
    ]);
    const ALLOW_SCHEMA_PREFIXES = [
        "VO_KHYZDF9G_CARD_OC67DFOU"
    ];

    const isAllowedCard = (obj) => {
        const comp = obj?.component;
        if (!comp || typeof comp !== "object") return false;

        const cardName = comp.extra_info?.cardName || "";
        if (ALLOW_CARD_NAMES.has(cardName)) return true;

        const schemaId = comp.data?.data?.modules?.AiCardContainer_0?.data?.meta?.dy_schema_id || "";
        if (schemaId && ALLOW_SCHEMA_PREFIXES.some((prefix) => schemaId.startsWith(prefix))) {
            return true;
        }

        const topic = comp.extra_info?.topic || comp.log_param?.__agent__topic || "";
        return topic === "常去地点";
    };

    const getDropTag = (obj) => {
        const comp = obj?.component;
        return (
            comp?.extra_info?.cardName ||
            comp?.data?.data?.sub_type ||
            comp?.data?.sub_type ||
            comp?.type ||
            "unknown"
        );
    };

    const cleanAllowedCard = (obj) => {
        const regions = obj?.component?.data?.data?.regions;
        if (Array.isArray(regions?.content)) {
            regions.content = regions.content.filter((name) => name !== "FeedTab");
        }
    };

    try {
        // 1. 普通主页信息流过滤
        if (url.includes("/ws/info_bff/contentFeed")) {
            const obj = JSON.parse(raw);
            const data = obj?.data;

            if (data && typeof data === "object" && !Array.isArray(data)) {
                if (data.modules && typeof data.modules === "object") {
                    delete data.modules.waterfall;
                    delete data.modules.header;
                }
                if (data.regions && typeof data.regions === "object") {
                    delete data.regions.waterfall;
                    delete data.regions.header;
                    if (Array.isArray(data.regions.content)) {
                        data.regions.content = data.regions.content.filter(
                            (name) => name !== "waterfall" && name !== "header"
                        );
                    }
                }
                if ("has_more" in data) data.has_more = false;
                if ("hasMore" in data) data.hasMore = false;
            }

            console.log("高德主页：普通信息流已过滤");
            return $done({ body: JSON.stringify(obj) });
        }

        // 2. AI 首页推荐 SSE 白名单过滤
        if (url.includes("/v1/ai_rec/home_qs")) {
            const text = raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw;

            // 非 SSE 异常响应（如限流或 JSON 报错）直接原样透传
            if (!/^(?:event|data):/m.test(text)) {
                return $done({});
            }

            const eol = text.includes("\r\n") ? "\r\n" : "\n";
            const blocks = text.split(/\r?\n\r?\n/);
            const keptBlocks = [];
            const droppedMap = new Map();

            let savedCommonLog = null;
            let commonLogAttached = false;
            let keptCards = 0;
            let droppedCount = 0;
            let seqNo = 1;

            for (const block of blocks) {
                if (!block.trim()) continue;

                const lines = block.split(/\r?\n/);
                const eventLine = lines.find((line) => line.startsWith("event:"));
                const eventType = eventLine ? eventLine.slice(6).trim() : "";

                // 放行非 data 控制事件（如 event: COMPLETE）
                if (eventType && eventType !== "data") {
                    keptBlocks.push(block);
                    continue;
                }

                const dataLines = lines.filter((line) => line.startsWith("data:"));
                if (!dataLines.length) {
                    keptBlocks.push(block);
                    continue;
                }

                const jsonText = dataLines
                    .map((line) => line.replace(/^data:\s?/, ""))
                    .join("\n");

                let obj;
                try {
                    obj = JSON.parse(jsonText);
                } catch (e) {
                    keptBlocks.push(block);
                    continue;
                }

                if (!savedCommonLog && obj.common_log_params) {
                    savedCommonLog = obj.common_log_params;
                }

                let shouldKeep = false;

                if (obj.is_done === true) {
                    // 结束帧：强制阻断翻页，同时防止非白名单卡片借结束帧漏网
                    obj.has_more = false;
                    delete obj.next_page_num;

                    if (isAllowedCard(obj)) {
                        cleanAllowedCard(obj);
                        keptCards++;
                    } else if (obj.component && typeof obj.component === "object") {
                        if (obj.component.type === "markdown") {
                            obj.component.text = "";
                            obj.component.displayText = "";
                        } else {
                            const tag = getDropTag(obj);
                            droppedMap.set(tag, (droppedMap.get(tag) || 0) + 1);
                            droppedCount++;
                            obj.component = {
                                displayText: "",
                                is_done: true,
                                log_param: {},
                                tts_package_id: "",
                                type: "markdown",
                                extra_info: { fallback_scene: "" },
                                text: ""
                            };
                        }
                    }
                    shouldKeep = true;
                } else if (isAllowedCard(obj)) {
                    cleanAllowedCard(obj);
                    keptCards++;
                    shouldKeep = true;
                } else {
                    const tag = getDropTag(obj);
                    droppedMap.set(tag, (droppedMap.get(tag) || 0) + 1);
                    droppedCount++;
                }

                if (!shouldKeep) continue;

                if (!commonLogAttached && savedCommonLog && !obj.common_log_params) {
                    obj.common_log_params = savedCommonLog;
                    commonLogAttached = true;
                } else if (obj.common_log_params) {
                    commonLogAttached = true;
                }

                if ("seq" in obj) {
                    obj.seq = String(seqNo++);
                }

                const outLines = [];
                let dataWritten = false;
                for (const line of lines) {
                    if (line.startsWith("data:")) {
                        if (!dataWritten) {
                            outLines.push(`data: ${JSON.stringify(obj)}`);
                            dataWritten = true;
                        }
                    } else {
                        outLines.push(line);
                    }
                }
                keptBlocks.push(outLines.join(eol));
            }

            if (!keptBlocks.length) {
                return $done({});
            }

            const summary = Array.from(droppedMap.entries())
                .map(([name, count]) => (count > 1 ? `${name}*${count}` : name))
                .join(", ");

            console.log(`高德AI白名单：保留=${keptCards}, 拦截=${droppedCount}${summary ? ` [${summary}]` : ""}`);
            return $done({ body: keptBlocks.join(eol + eol) + eol + eol });
        }

        $done({});
    } catch (e) {
        console.log(`高德脚本异常：${e}`);
        $done({});
    }
})();