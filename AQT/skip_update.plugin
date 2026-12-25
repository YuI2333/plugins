#!name=安全通
#!desc=自用，屏蔽安全通升级弹窗、小红点、水印、未领积分提示及轨迹上报
#!icon=https://raw.githubusercontent.com/YuI2333/plugins/refs/heads/main/AQT/AQT.PNG
#!date=2026-12-25 08:58:00

[Rewrite]
# 1. 屏蔽升级弹窗（含清理标题与提示文案）
^https:\/\/zhscjgyth\.scjg\.hangzhou\.gov\.cn\/tzsb\/tzthird\/dtaqt\/WXB\/ant-server\/user\/new\/version\/v2(\?.*)?$ response-body-json-jq 'if .data then .data.popupDisplay = 0 | .data.type = 0 | .data.title = "" | .data.msg = "" | (if .data.generalUpdate then .data.generalUpdate.popupDisplay = 0 | .data.generalUpdate.updateType = 0 | .data.generalUpdate.version = "1.0.0" else . end) else . end'

# 2. 去除左上角小红点
^https:\/\/zhscjgyth\.scjg\.hangzhou\.gov\.cn\/tzsb\/tzthird\/dtaqt\/WXB\/pigeon-server\/hasNew(\?.*)?$ response-body-json-jq 'if .data != null then .data = false else . end'

# 3. 去除消息列表内红点
^https:\/\/zhscjgyth\.scjg\.hangzhou\.gov\.cn\/tzsb\/tzthird\/dtaqt\/WXB\/pigeon-server\/ctgMsgWB(\?.*)?$ response-body-json-jq 'if .data.list then .data.list |= map(.hasNew = false) else . end'

# 4. 去除界面水印
^https:\/\/zhscjgyth\.scjg\.hangzhou\.gov\.cn\/tzsb\/tzthird\/dtaqt\/WXB\/auth-server\/auth\/getPermissions4App(\?.*)?$ response-body-json-jq 'if .data then .data.watermarkId = "" else . end'

# 5. 去除未领积分提示
^https:\/\/zhscjgyth\.scjg\.hangzhou\.gov\.cn\/tzsb\/tzthird\/dtaqt\/WXB\/auth-server\/user\/myInfo\/v1(\?.*)?$ response-body-json-jq 'if .data then .data.unReceivePoints = 0 else . end'

# 6. 拦截位置轨迹上报（返回正常成功响应，防止重试报错）
^https:\/\/zhscjgyth\.scjg\.hangzhou\.gov\.cn\/tzsb\/tzthird\/dtaqt\/WXB\/bull-server\/userTrack\/saveTracks(\?.*)?$ mock-response-body data-type=text data='{"code":200,"data":null,"message":"SUCCESS"}' status-code=200 headers={"Content-Type":"application/json;charset=UTF-8"}

[MitM]
hostname = zhscjgyth.scjg.hangzhou.gov.cn