/**
 * 屏蔽山姆会员攻略入口文案
 */
let body = $response.body;

if (body) {
    try {
        let obj = JSON.parse(body);
        if (obj && obj.data) {
            obj.data = {};
        }
        $done({ body: JSON.stringify(obj) });
    } catch (e) {
        console.log("sams_member_guide 解析失败: " + e);
        $done({});
    }
} else {
    $done({});
}