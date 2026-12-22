// 更新日期：2026-12-22 12:31:00
const body = $response?.body;
if (!body) {
    $done({});
} else {
    try {
        const obj = JSON.parse(body);
        const list = obj?.data?.dataList;
        let modified = false;

        if (Array.isArray(list)) {
            const cleanNode = (node) => {
                if (!node || typeof node !== "object") return;
                if ("iconMsg" in node) {
                    delete node.iconMsg;
                    modified = true;
                }
                if (Array.isArray(node.children)) {
                    node.children.forEach(cleanNode);
                }
            };
            list.forEach(cleanNode);
        }

        $done(modified ? { body: JSON.stringify(obj) } : {});
    } catch (e) {
        $done({});
    }
}