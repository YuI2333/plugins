/*
 * 山姆：屏蔽赠送亲友卡等全局弹窗
 */
if ($response && $response.body) {
  try {
    let obj = JSON.parse($response.body);
    if (obj && obj.data) {
      obj.data = null;
      $done({ body: JSON.stringify(obj) });
    } else {
      $done({});
    }
  } catch (e) {
    $done({});
  }
} else {
  $done({});
}