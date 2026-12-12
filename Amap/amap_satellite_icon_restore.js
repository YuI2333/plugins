
let body = $response.body;

try {
    let obj = JSON.parse(body);

    if (obj && obj.data) {
        const targets = [
            "3D_icon_satellite",
            "satellite_icon_angle",
            "3D_icon"
        ];

        let modified = [];

        for (const key of targets) {
            if (obj.data[key]) {
                obj.data[key] = {
                    status: 2,
                    version: "",
                    value: ""
                };

                modified.push(key);
            }
        }

        if (modified.length > 0) {
            console.log(
                "[高德图标恢复] 已修改：" + modified.join(", ")
            );

            body = JSON.stringify(obj);
        }
    }

} catch (e) {
    console.log("[高德图标恢复] 解析失败：" + e);
}

$done({ body: body });
