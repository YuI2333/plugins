
let body = $response.body;

try {
    let obj = JSON.parse(body);

    if (!obj.data) {
        console.log("[AMap] 没有找到 data");
        $done({body: body});
    } else {
        const keys = [
            "3D_icon_satellite",
            "satellite_icon_angle",
            "3D_icon"
        ];

        let found = [];

        for (const key of keys) {
            if (obj.data[key]) {
                found.push(key);

                obj.data[key] = {
                    status: 2,
                    version: "",
                    value: ""
                };
            }
        }

        console.log("[AMap] 配置总数：" +
            Object.keys(obj.data).length);

        console.log("[AMap] 命中字段：" +
            found.join(","));

        console.log("[AMap] 修改完成");

        $done({body: JSON.stringify(obj)});
    }
} catch (e) {
    console.log("[AMap] JSON解析失败：" + e);
    $done({body: body});
}
